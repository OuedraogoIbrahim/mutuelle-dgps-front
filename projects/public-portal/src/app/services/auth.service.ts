import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, User, AuthType } from '../models/auth.models';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'public_auth_token';
    private readonly REFRESH_TOKEN_KEY = 'public_auth_refresh_token';
    private readonly USER_KEY = 'public_auth_user';
    private readonly AUTH_TYPE_KEY = 'public_auth_type';
    
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();
    
    private currentAuthTypeSubject = new BehaviorSubject<AuthType | null>(null);
    public currentAuthType$ = this.currentAuthTypeSubject.asObservable();

    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    constructor() {
        this.loadUserFromStorage();
    }

    /**
     * Login based on auth type (federation, union, or structure)
     */
    login(request: LoginRequest, authType: AuthType): Observable<LoginResponse> {
        let loginUrl = '';
        
        switch(authType) {
            case 'federation':
                loginUrl = `${this.apiUrl}/auth/federation/login`;
                break;
            case 'union':
                loginUrl = `${this.apiUrl}/auth/union/login`;
                break;
            case 'structure':
                loginUrl = `${this.apiUrl}/auth/structure/login`;
                break;
            default:
                throw new Error('Invalid auth type');
        }

        
        return this.http.post<LoginResponse>(loginUrl, request).pipe(
            tap(response => this.handleLoginSuccess(response, authType))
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

    private handleLoginSuccess(response: LoginResponse, authType: AuthType): void {
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        if (response.refreshToken) {
            localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
        }
        // Stocker expiresAt pour l'interceptor de session
        if ((response as any).expiresAt) {
            localStorage.setItem('expiresAt', (response as any).expiresAt);
        }
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        localStorage.setItem(this.AUTH_TYPE_KEY, authType);
        this.currentUserSubject.next(response.user as any);
        this.currentAuthTypeSubject.next(authType);
    }

    clearSession(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem(this.AUTH_TYPE_KEY);
        localStorage.removeItem('expiresAt');
        this.currentUserSubject.next(null);
        this.currentAuthTypeSubject.next(null);
    }

    private loadUserFromStorage(): void {
        const userJson = localStorage.getItem(this.USER_KEY);
        const authType = localStorage.getItem(this.AUTH_TYPE_KEY) as AuthType | null;
        
        
        if (userJson && authType) {
            try {
                const user = JSON.parse(userJson);
                this.currentUserSubject.next(user);
                this.currentAuthTypeSubject.next(authType);
            } catch (e) {
                this.clearSession();
            }
        } else {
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

    getCurrentAuthType(): AuthType | null {
        return this.currentAuthTypeSubject.value;
    }

    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) {
            return false;
        }
        
        // VÃ©rifier aussi si le token est expirÃ©
        if (this.isTokenExpired()) {
            return false;
        }
        
        return true;
    }

    isLoggedIn(): boolean {
        const token = this.getToken();
        if (!token) {
            return false;
        }
        
        // VÃ©rifier si le token est expirÃ©
        return !this.isTokenExpired();
    }

    /**
     * VÃ©rifier si le token est expirÃ© en comparant avec expiresAt
     */
    isTokenExpired(): boolean {
        const expiresAt = localStorage.getItem('expiresAt');
        
        if (!expiresAt) {
            return true;
        }

        try {
            const expirationDate = new Date(expiresAt);
            const now = new Date();
            
            const isExpired = now >= expirationDate;
            
            if (isExpired) {
            } else {
                const timeLeft = Math.floor((expirationDate.getTime() - now.getTime()) / 1000);
            }
            
            return isExpired;
        } catch (e) {
            return true;
        }
    }
}

