import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

// Interface pour la configuration de l'API (compatible avec ui-kit)
interface ApiConfig {
  apiUrl: string;
}

// Token d'injection pour l'URL de l'API (compatible avec ui-kit)
import { InjectionToken } from '@angular/core';
export const API_CONFIG = new InjectionToken<ApiConfig>('api.config');

export interface UserDto {
  id: string;
  username?: string;
  nom?: string;
  prenom?: string;
  email: string;
  telephone?: string;
  actif?: boolean;
  statut?: string;
  mutuelleId?: string;
  mutuelleName?: string;
  mutuellNom?: string;
  mutuelleCode?: string;
  mutuelleMontantCotisation?: number;
  mutuelleDureeObservationMois?: number;
  matricule?: string;
  centreSanteId?: string;
  roleId?: string;
  role?: {
    nom: string;
    description?: string;
  };
  typeUtilisateur?: 'ADHERENT' | 'GESTIONNAIRE_MUTUELLE' | 'GESTIONNAIRE_SANTE' | 'ADMIN_SYSTEME';
  roles?: RoleDto[];
}

export interface RoleDto {
  id: string;
  code: 'ADHERENT' | 'GEST_MUTUELLE' | 'GEST_SANTE' | 'SUPER_ADMIN';
  libelle: string;
  description?: string;
  actif: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  expiresIn: number;
  user: UserDto;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private readonly API_URL = this.apiConfig.apiUrl;
  
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
  private readonly USER_KEY = 'auth_user';
  
  private currentUserSubject = new BehaviorSubject<UserDto | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUserFromStorage();
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    console.log('📤 POST /auth/login - Payload:', { email: request.email });
    
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, request).pipe(
      tap(response => {
        console.log('📥 POST /auth/login - Response:', response);
        this.handleLoginSuccess(response);
      }),
      catchError(error => {
        console.error('❌ POST /auth/login - Error:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): Observable<void> {
    console.log('📤 POST /auth/logout');
    
    return this.http.post<void>(`${this.API_URL}/auth/logout`, {}).pipe(
      tap(() => {
        console.log('📥 POST /auth/logout - Success');
        this.clearSession();
      }),
      catchError(error => {
        console.error('❌ POST /auth/logout - Error:', error);
        // Même en cas d'erreur, on nettoie la session locale
        this.clearSession();
        return throwError(() => error);
      })
    );
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }
    
    console.log('📤 POST /auth/refresh');
    
    const request: RefreshTokenRequest = { refreshToken };
    
    return this.http.post<RefreshTokenResponse>(`${this.API_URL}/auth/refresh`, request).pipe(
      tap(response => {
        console.log('📥 POST /auth/refresh - Success');
        // Mettre à jour le token
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
      }),
      catchError(error => {
        console.error('❌ POST /auth/refresh - Error:', error);
        // Si le refresh échoue, déconnecter l'utilisateur
        this.clearSession();
        return throwError(() => error);
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    console.log('📤 POST /auth/forgot-password - Email:', email);
    
    return this.http.post(`${this.API_URL}/auth/forgot-password`, { email }).pipe(
      tap(response => console.log('📥 POST /auth/forgot-password - Response:', response)),
      catchError(error => {
        console.error('❌ POST /auth/forgot-password - Error:', error);
        return throwError(() => error);
      })
    );
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    console.log('📤 POST /auth/verify-otp');
    
    return this.http.post(`${this.API_URL}/auth/verify-otp`, { email, otp }).pipe(
      tap(response => console.log('📥 POST /auth/verify-otp - Response:', response)),
      catchError(error => {
        console.error('❌ POST /auth/verify-otp - Error:', error);
        return throwError(() => error);
      })
    );
  }

  changePassword(request: any): Observable<any> {
    console.log('📤 POST /auth/change-password');
    
    return this.http.post(`${this.API_URL}/auth/change-password`, request).pipe(
      tap(response => console.log('📥 POST /auth/change-password - Response:', response)),
      catchError(error => {
        console.error('❌ POST /auth/change-password - Error:', error);
        return throwError(() => error);
      })
    );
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

  getCurrentUser(): UserDto | null {
    return this.currentUserSubject.value;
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
