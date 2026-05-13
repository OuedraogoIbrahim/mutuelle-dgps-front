import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import type {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  ProfileApiResponse,
  PasswordChangeResponse
} from '../../models/profile/profile.model';
import { API_CONFIG } from '../auth';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private readonly timeoutDuration = 30000; // 30 secondes

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl}/profile`;
  }

  /**
   * Récupère le profil complet de l'utilisateur connecté
   * Endpoint: GET /api/v1/profile
   * Authentification: JWT Token requis
   */
  getProfile(): Observable<ProfileApiResponse> {
    return this.http.get<ProfileApiResponse>(this.apiUrl).pipe(
      timeout(this.timeoutDuration),
      catchError(error => {
        console.error('ProfileService.getProfile error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Met à jour les informations du profil de l'utilisateur connecté
   * Endpoint: PUT /api/v1/profile
   * Authentification: JWT Token requis
   * @param request - Données à mettre à jour (tous les champs sont optionnels)
   */
  updateProfile(request: UpdateProfileRequest): Observable<ProfileApiResponse> {
    return this.http.put<ProfileApiResponse>(this.apiUrl, request).pipe(
      timeout(this.timeoutDuration),
      catchError(error => {
        console.error('ProfileService.updateProfile error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Change le mot de passe de l'utilisateur connecté
   * Endpoint: POST /api/v1/profile/change-password
   * Authentification: JWT Token requis
   * @param request - Ancien mot de passe, nouveau mot de passe et confirmation
   */
  changePassword(request: ChangePasswordRequest): Observable<PasswordChangeResponse> {
    return this.http.post<PasswordChangeResponse>(`${this.apiUrl}/change-password`, request).pipe(
      timeout(this.timeoutDuration),
      catchError(error => {
        console.error('ProfileService.changePassword error:', error);
        return throwError(() => error);
      })
    );
  }
}
