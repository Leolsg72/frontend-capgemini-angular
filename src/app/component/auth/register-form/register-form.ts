
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../services/auth.service';
import { PasswordHashService } from '../../../services/password-hash.service';
import { User } from '../../../models/user';
import { Reservation } from '../../../models/reservation';
import { Role } from '../../../models/role';

@Component({
  selector: 'app-register-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register-form.html',
  styleUrl: './register-form.css'
})
export class RegisterForm {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private passwordHashService = inject(PasswordHashService);
  private router = inject(Router);

  errorMessage = signal('');
  isLoading = signal(false);

  private namePattern = /^\p{L}+(?:['’\-\s]\p{L}+)*$/u;
  private usernamePattern = /^[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*$/;
  private passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`]).+$/;

  registerForm = this.fb.nonNullable.group({

    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(100),
        Validators.pattern(this.namePattern)
      ]
    ],

    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(100),
        Validators.pattern(this.namePattern)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(100)
      ]
    ],

    username: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100),
        Validators.pattern(this.usernamePattern)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100),
        Validators.pattern(this.passwordPattern)
      ]
    ],

    reservations: this.fb.nonNullable.control<Reservation[]>([])

  });

  get firstName() {return this.registerForm.controls.firstName;}
  get lastName() {return this.registerForm.controls.lastName;}
  get email() {return this.registerForm.controls.email;}
  get username() {return this.registerForm.controls.username;}
  get password() {return this.registerForm.controls.password;}

  onRegister(): void {

    this.errorMessage.set('');

    if (this.isLoading()) {
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const values = this.registerForm.getRawValue();

    const user: User = {
      id: null,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      username: values.username.trim(),
      password: this.passwordHashService.hashPassword(values.password),
      role: Role.ROLE_USER,
      reservations: values.reservations
    };

    this.isLoading.set(true);

    this.authService.register(user).subscribe({

      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/']);
      },

      error: (error) => {

        this.isLoading.set(false);

        if (error.status === 409) {
          this.errorMessage.set(
            'This email address or username is already used'
          );
        } else if (error.status === 400) {
          this.errorMessage.set(
            error.error?.message ||
            'The information provided is invalid'
          );
        } else {
          this.errorMessage.set(
            'An error occurred while creating the account. Please try again'
          );
        }

      }

    });

  }
}