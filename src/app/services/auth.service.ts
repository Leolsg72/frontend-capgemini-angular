import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, catchError, switchMap, map, finalize } from 'rxjs';

import { AuthResponse } from '../models/auth-response';
import { LoginRequest } from '../models/login-request';
import { User } from '../models/user';

@Injectable({
providedIn: 'root'
})
export class AuthService {

    private readonly apiUrl = 'http://localhost:8080/api/auth';
    private http = inject(HttpClient);

    readonly currentUser = signal<User | null>(null);

    readonly isLoadingSession = signal(true);
    readonly isLoggedIn = computed(() => this.currentUser() !== null);
    readonly isAdmin = computed(() => this.currentUser()?.role === 'ROLE_ADMIN');

    login(loginRequest: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, loginRequest)
        .pipe(
            tap(response => this.saveToken(response)),
            switchMap(response =>
                this.loadCurrentUser().pipe(
                    map(() => response)
                )
            )
        );
    }

    register(user: User): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, user)
        .pipe(
            tap(response => this.saveToken(response)),
            switchMap(response =>
                this.loadCurrentUser().pipe(
                    map(() => response)
                )
            )
        );
    }

    getMe(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/me`);
    }

    updateMe(user: User): Observable<User> {
        return this.http.put<AuthResponse>(`${this.apiUrl}/me`, user).pipe(
            tap(response => this.saveToken(response)),

            switchMap(() => this.getMe()),

            tap(updatedUser => {
                this.currentUser.set(updatedUser);
            })
        );
    }

    deleteMe() : Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/me`);
    }

    loadCurrentUser(): Observable<User | null> {
        if (!this.getToken()) {
            this.clearSession();
            this.isLoadingSession.set(false);
            return of(null);
        }

        this.isLoadingSession.set(true);

        return this.getMe().pipe(
            tap(user => { this.currentUser.set(user); }),
            map(user => user),
            catchError(() => {
                this.clearSession();
                return of(null);
            }),
            finalize(() => {
                this.isLoadingSession.set(false);
            })
        );
    }

    private saveToken(response: AuthResponse): void {
        localStorage.setItem('token', response.token);
        localStorage.setItem('email', response.email);
        localStorage.setItem('role', response.role);
        localStorage.setItem('id', response.id.toString());
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    private clearSession(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
        localStorage.removeItem('id');

        this.currentUser.set(null);
    }

    logout(): void {
        this.clearSession();
        this.isLoadingSession.set(false);
    }
}