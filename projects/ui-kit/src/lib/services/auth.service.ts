import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.models';
import { API_CONFIG } from '../config/api-config.token';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'auth_token';
    private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
    private readonly USER_KEY = 'auth_user';
    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = this.config.apiUrl;

    constructor() {
        this.loadUserFromStorage();
    }

    login(request: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request).pipe(
            tap(response => this.handleLoginSuccess(response))
        );
    }

    logout(): void {
        const refreshToken = this.getRefreshToken();
        if (refreshToken) {
            this.http.post(`${this.apiUrl}/auth/logout`, { refreshToken } as any).subscribe({
                error: (err) => console.error('Logout failed', err) // Best effort
            });
        }
        this.clearSession();
    }

    refreshToken(): Observable<any> {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }
        return this.http.post<any>(`${this.apiUrl}/auth/refresh`, { refreshToken }).pipe(
            tap(response => {
                localStorage.setItem(this.TOKEN_KEY, response.accessToken);
                if (response.refreshToken) {
                    localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
                }
            })
        );
    }

    forgotPassword(email: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/auth/forgot-password`, { email });
    }

    verifyOtp(email: string, otp: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/auth/verify-otp`, { email, otp });
    }

    changePassword(request: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/auth/change-password`, request);
    }

    private clearSession(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.currentUserSubject.next(null);
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    private handleLoginSuccess(response: LoginResponse): void {
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        if (response.refreshToken) {
            localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
        }
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        this.currentUserSubject.next(response.user);
    }

    private loadUserFromStorage(): void {
        const userStr = localStorage.getItem(this.USER_KEY);
        if (userStr) {
            try {
                this.currentUserSubject.next(JSON.parse(userStr));
            } catch (e) {
                console.error('Error parsing user from storage', e);
                this.clearSession();
            }
        }
    }
}
