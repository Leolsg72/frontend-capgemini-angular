import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { UserService } from '../../../services/user.service';
import { ApiErrorService } from '../../../services/api-error.service';
import { PasswordHashService } from '../../../services/password-hash.service';

import { UserCreationDto } from '../../../models/creation-dto/user-create.dto';
import { User } from '../../../models/user';
import { Role } from '../../../models/role';

import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.css',
})
export class UserFormComponent implements OnInit {

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private apiErrorService = inject(ApiErrorService);
  private passwordHashService = inject(PasswordHashService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly Role = Role;

  userId: number | null = null;

  isLoading = signal(false);
  errorMessage = signal('');

  private readonly namePattern =
    /^\p{L}+(?:['’\-\s]\p{L}+)*$/u;

  private readonly usernamePattern =
    /^[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*$/;

  private readonly passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`]).+$/;

  userForm = this.fb.group({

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

    role: this.fb.nonNullable.control(Role.ROLE_USER, [
      Validators.required
    ]),

    password: this.fb.control<string | null>(null, [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(100),
      Validators.pattern(this.passwordPattern)
    ])

  });

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id !== null) {

      this.userId = Number(id);

      // En modification, le mot de passe n'est plus requis.
      this.userForm.controls.password.clearValidators();
      this.userForm.controls.password.reset(null);
      this.userForm.controls.password.updateValueAndValidity();

      this.userService.getById(this.userId).subscribe({

        next: (user) => {
          this.userForm.patchValue({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            username: user.username,
            role: user.role as Role
          });
        },

        error: (httpError: HttpErrorResponse) => {
          this.apiErrorService.handleError(httpError);
        }

      });
    }
  }

  submit(): void {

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

    const values = this.userForm.getRawValue();

    const hashedPassword = values.password?.trim()
      ? this.passwordHashService.hashPassword(values.password.trim())
      : undefined;

    this.isLoading.set(true);

    if (this.userId === null) {

      // CREATE USER
      const dto: UserCreationDto = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        username: values.username.trim(),
        role: values.role,
        password: hashedPassword,
        reservations: []
      };

      this.userService.create(dto).subscribe({

        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/user/list']);
        },

        error: (httpError: HttpErrorResponse) => {
          this.isLoading.set(false);
          this.apiErrorService.handleError(httpError);
        }

      });

    } else {

      // UPDATE USER
      const dto: User = {
        id: this.userId,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        username: values.username.trim(),
        role: values.role,
        password: undefined,
        reservations: []
      };

      this.userService.update(this.userId, dto).subscribe({

        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/user/list']);
        },

        error: (httpError: HttpErrorResponse) => {
          this.isLoading.set(false);
          this.apiErrorService.handleError(httpError);
        }

      });
    }
  }
}