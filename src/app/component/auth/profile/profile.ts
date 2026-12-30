
import { Component, inject, signal, OnInit } from '@angular/core';
import {FormBuilder,Validators,ReactiveFormsModule} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../services/auth.service';
import { PasswordHashService } from '../../../services/password-hash.service';
import { User } from '../../../models/user';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {

  private authService = inject(AuthService);
  private passwordHashService = inject(PasswordHashService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  successMessage = signal('');
  errorMessage = signal('');
  isLoading = signal(false);
  isDeleting = signal(false);

  user = this.authService.currentUser();

  private readonly namePattern = /^\p{L}+(?:['’\-\s]\p{L}+)*$/u;
  private readonly usernamePattern = /^[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*$/;
  private readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`]).+$/;

  userForm = this.fb.group({

    id: this.fb.control<number | null>(null),

    firstName: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(1),
      Validators.maxLength(100),
      Validators.pattern(this.namePattern)
    ]),

    lastName: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(1),
      Validators.maxLength(100),
      Validators.pattern(this.namePattern)
    ]),

    email: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(100)
    ]),

    username: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(100),
      Validators.pattern(this.usernamePattern)
    ]),

    password: this.fb.control<string | null>(null, [
      Validators.minLength(8),
      Validators.maxLength(100),
      Validators.pattern(this.passwordPattern)
    ])

  });

  ngOnInit(): void {

    const user = this.user;

    if (user) {
      this.userForm.patchValue({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        password: null
      });
    }

  }

  onSubmit(): void {

    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.isLoading()) {
      return;
    }

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.errorMessage.set(
        'Please check the information you entered.'
      );
      return;
    }

    const user = this.user;

    if (!user) {
      this.errorMessage.set(
        'Unable to retrieve your profile.'
      );
      return;
    }

    const values = this.userForm.getRawValue();

    const dto: User = {
      id: user.id,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      username: values.username.trim(),
      password: values.password ? this.passwordHashService.hashPassword(values.password) : undefined,
      role: user.role,
      reservations: []
    };

    this.isLoading.set(true);

    this.authService.updateMe(dto).subscribe({

      next: (updatedUser) => {

        this.isLoading.set(false);

        this.user = updatedUser;

        this.userForm.patchValue({
          id: updatedUser.id,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          username: updatedUser.username,
          password: null
        });

        this.successMessage.set(
          'Your profile has been successfully updated!'
        );

      },

      error: (error) => {

        this.isLoading.set(false);

        if (error.status === 409) {
          this.errorMessage.set(
            'This email address or username is already in use.'
          );
        } else if (error.status === 400) {
          this.errorMessage.set(
            error.error?.message ||
            'The information entered is invalid.'
          );
        } else {
          this.errorMessage.set(
            error.error?.message ||
            'An error occurred while updating the profile.'
          );
        }

      }

    });

  }

  deleteAccount(): void {

    if (this.isDeleting() || this.isLoading()) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your account? This action cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isDeleting.set(true);

    this.authService.deleteMe().subscribe({

      next: () => {
        this.authService.logout();
        this.router.navigate(['/']);
      },

      error: (error) => {
        this.isDeleting.set(false);

        if (error.status === 409) {
          this.errorMessage.set(
            'Your account cannot be deleted because of an existing restriction.'
          );
        } else {
          this.errorMessage.set(
            'An error occurred while deleting your account.'
          );
        }
      }
    });
  }
}