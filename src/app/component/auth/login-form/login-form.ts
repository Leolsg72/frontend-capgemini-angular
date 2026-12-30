
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../services/auth.service';
import { PasswordHashService } from '../../../services/password-hash.service';
import { LoginRequest } from '../../../models/login-request';

@Component({
    selector: 'app-login-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './login-form.html',
    styleUrl: './login-form.css',
})
export class LoginForm {

    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private passwordHashService = inject(PasswordHashService);
    private router = inject(Router);

    loginForm = this.fb.nonNullable.group({
        email: ['', [ Validators.required, Validators.email ]],
        password: ['', [ Validators.required ]]
    });

    errorMessage = signal('');
    isLoading = signal(false);

    onLogin(): void {

        if (this.isLoading()) {
            return;
        }

        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.errorMessage.set('');
        this.isLoading.set(true);

        const values = this.loginForm.getRawValue();

        const loginRequest: LoginRequest = {
            email: values.email,
            password: this.passwordHashService.hashPassword(values.password)
        };

        this.authService.login(loginRequest).subscribe({
            next: () => {
                this.isLoading.set(false);
                this.router.navigate(['/']);
            },
            error: (error) => {
                this.isLoading.set(false);

                if (error.status === 401 || error.status === 403) {
                    this.errorMessage.set('Email or password incorrect');
                } 
                else {
                    this.errorMessage.set('An error occurred while logging in. Please try again later');
                }
            }
        });
    }

    get email() { return this.loginForm.get('email'); }
    get password() { return this.loginForm.get('password'); }
}