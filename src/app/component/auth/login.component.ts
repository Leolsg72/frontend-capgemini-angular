import { Component, ChangeDetectorRef  } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  loginForm: FormGroup;

  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required
      ]]
    });
  }

  onLogin(): void {

    // Ne rien faire si le formulaire est invalide
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    const credentials = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    this.authService.login(credentials).subscribe({

      next: (response) => {
        console.log('Connexion réussie !', response);

        this.isLoading = false;

        // Redirection vers la page d'accueil
        this.router.navigate(['/']);
      },

      error: (error) => {
  console.error('Erreur de connexion', error);

  this.isLoading = false;

  if (error.status === 401 || error.status === 403) {
    this.errorMessage = 'Email ou mot de passe incorrect.';
  } else {
    this.errorMessage =
      'Une erreur est survenue lors de la connexion. Veuillez réessayer.';
  }

  this.cdr.detectChanges();
}
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }
}