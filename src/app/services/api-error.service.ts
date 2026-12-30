import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api-error';

@Injectable({
    providedIn: 'root'
})
export class ApiErrorService {

    handleError(httpError: HttpErrorResponse): ApiError {

        // Retrieve the error sent by Spring Boot
        const backendError = httpError.error as Partial<ApiError> | null;

        return {
            timestamp: backendError?.timestamp ?? new Date().toISOString(),

            status: backendError?.status ?? httpError.status,

            error: backendError?.error ?? httpError.statusText,

            message: backendError?.message
                ?? 'An unexpected error occurred.',

            details: backendError?.details ?? {}
        };
    }
}