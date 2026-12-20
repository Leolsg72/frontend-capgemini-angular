
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../services/auth.service';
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

        const loginRequest: LoginRequest = this.loginForm.getRawValue();

        this.authService.login(loginRequest).subscribe({
            next: () => {
                this.isLoading.set(false);
                this.router.navigate(['/']);
            },
            error: (error) => {
                this.isLoading.set(false);

                if (error.status === 401 || error.status === 403) {
                    this.errorMessage.set('Email ou mot de passe incorrect');
                } 
                else {
                    this.errorMessage.set('Une erreur est apparue lors de la connexion. Merci de réessayer plus tard');
                }
            }
        });
    }

    get email() { return this.loginForm.get('email'); }
    get password() { return this.loginForm.get('password'); }
}