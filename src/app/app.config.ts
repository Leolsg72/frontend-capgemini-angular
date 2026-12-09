import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import { provideRouter } from '@angular/router';

import {
  provideHttpClient,
  withInterceptorsFromDi,
  HTTP_INTERCEPTORS
} from '@angular/common/http';

import { routes } from './app.routes';
import { AuthInterceptor } from './interceptor/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Gestion des erreurs globales du navigateur
    provideBrowserGlobalErrorListeners(),

    // Configuration du routing
    provideRouter(routes),

    // Configuration HTTP et activation des intercepteurs
    provideHttpClient(withInterceptorsFromDi()),

    // Intercepteur JWT
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
}