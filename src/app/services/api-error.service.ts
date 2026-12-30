import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api-error';

@Injectable({
    providedIn: 'root'
})
export class ApiErrorService {

    // Global error state
    apiError = signal<ApiError | null>(null);

    // Transform HTTP error into ApiError
    handleError(httpError: HttpErrorResponse): void {

        const backendError = httpError.error as Partial<ApiError> | null;

        this.apiError.set({

            timestamp: backendError?.timestamp ?? new Date().toISOString(),

            status: backendError?.status ?? httpError.status,

            error: backendError?.error ?? httpError.statusText,

            message: backendError?.message
                ?? 'An unexpected error occurred.',

            details: backendError?.details ?? {}

        });
    }

    // Close notification
    clearError(): void {
        this.apiError.set(null);
    }
}