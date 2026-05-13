import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { LoginRequest, LoginResponse, UserDto } from '../models/auth.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = inject(API_BASE_URL);
  private readonly TOKEN_KEY = 'admin_auth_token';
  private readonly REFRESH_TOKEN_KEY = 'admin_auth_refresh_token';
  private readonly USER_KEY = 'admin_auth_user';
  
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private currentUserSubject = new BehaviorSubject<UserDto | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUserFromStorage();
  }

  /**
   * Connexion utilisateur
   */
  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/admin/login`, request).pipe(
      tap(response => this.handleLoginSuccess(response))
    );
  }

  /**
   * DÃ©connexion utilisateur
   */
  logout(): void {
    const refreshToken = this.getRefreshToken();
    
    // Tentative de logout cÃ´tÃ© serveur (best effort)
    if (refreshToken) {
      this.http.post(`${this.API_URL}/auth/logout`, { refreshToken }).subscribe({
        error: (err) => console.error('Logout backend failed', err)
      });
    }
    
    this.clearSession();
    this.router.navigate(['/login']);
  }

  /**
   * RafraÃ®chir le token
   */
  refreshToken(): Observable<LoginResponse> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      this.clearSession();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<LoginResponse>(`${this.API_URL}/auth/refresh`, { refreshToken }).pipe(
      tap(response => this.handleLoginSuccess(response))
    );
  }

  /**
   * RÃ©cupÃ©rer le token d'accÃ¨s
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * RÃ©cupÃ©rer le refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * VÃ©rifier si l'utilisateur est connectÃ©
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * RÃ©cupÃ©rer l'utilisateur actuel
   */
  getCurrentUser(): UserDto | null {
    return this.currentUserSubject.value;
  }

  /**
   * VÃ©rifier si l'utilisateur a un rÃ´le spÃ©cifique
   */
  hasRole(roleName: string): boolean {
    const user = this.getCurrentUser();
    return user?.role?.nom === roleName;
  }

  /**
   * VÃ©rifier si l'utilisateur est super admin
   */
  isSuperAdmin(): boolean {
    return this.hasRole('SUPER_ADMIN');
  }

  /**
   * GÃ©rer le succÃ¨s de la connexion
   */
  private handleLoginSuccess(response: LoginResponse): void {
    localStorage.setItem(this.TOKEN_KEY, response.accessToken);
    
    if (response.refreshToken) {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
    }
    
    // Stocker expiresAt pour l'interceptor de session
    if ((response as any).expiresAt) {
      localStorage.setItem('expiresAt', (response as any).expiresAt);
    }
    
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }

  /**
   * Charger l'utilisateur depuis le localStorage
   */
  private loadUserFromStorage(): void {
    const userJson = localStorage.getItem(this.USER_KEY);
    
    if (userJson) {
      try {
        const user = JSON.parse(userJson) as UserDto;
        this.currentUserSubject.next(user);
      } catch (error) {
        this.clearSession();
      }
    }
  }

  /**
   * Nettoyer la session
   */
  private clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem('expiresAt');
    this.currentUserSubject.next(null);
  }
}

