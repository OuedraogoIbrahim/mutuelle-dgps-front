import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { LoginRequest, LoginResponse, User } from '../models/auth.models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'agrement_auth_token';
    private readonly REFRESH_TOKEN_KEY = 'agrement_auth_refresh_token';
    private readonly USER_KEY = 'agrement_auth_user';
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = this.config.apiUrl;

    constructor() {
        this.loadUserFromStorage();
    }

    login(request: LoginRequest): Observable<LoginResponse> {
        const loginUrl = `${this.apiUrl}/auth/cotems/login`;
        return this.http.post<LoginResponse>(loginUrl, request).pipe(
            tap(response => this.handleLoginSuccess(response))
        );
    }

    logout(): void {
        const token = this.getToken();
        if (token) {
            this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe({
                next: () => console.log('âœ… DÃ©connexion rÃ©ussie'),
                error: (err) => console.error('âŒ Erreur lors de la dÃ©connexion', err)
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

    private handleLoginSuccess(response: LoginResponse): void {
        // L'API renvoie 'accessToken'
        const token = (response as any).accessToken || response.token;
        localStorage.setItem(this.TOKEN_KEY, token);
        if (response.refreshToken) {
            localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
        }
        // Stocker expiresAt pour l'interceptor de session
        if ((response as any).expiresAt) {
            localStorage.setItem('expiresAt', (response as any).expiresAt);
        }
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        this.currentUserSubject.next(response.user as any);
    }

    private clearSession(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem('expiresAt');
        this.currentUserSubject.next(null);
    }

    private loadUserFromStorage(): void {
        const userJson = localStorage.getItem(this.USER_KEY);
        if (userJson) {
            try {
                const user = JSON.parse(userJson);
                this.currentUserSubject.next(user);
            } catch (e) {
                this.clearSession();
            }
        }
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }
}

