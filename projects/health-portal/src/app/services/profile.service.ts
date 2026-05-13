import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// Interface complète de la réponse du backend
export interface UserProfileResponse {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photoUrl?: string;
  username?: string;
  statut?: string;
  emailVerifie?: boolean;
  dateCreationCompte?: string;
  derniereConnexion?: string;
  centreSante?: any;
  mutuelle?: {
    id: string;
    nom: string;
    code: string;
    sigle: string;
  };
  role?: {
    id: string;
    nom: string;
    description: string;
  };
}

// Interface simplifiée pour l'application
export interface UserProfile {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Réponse du backend
export interface ApiResponse<T> {
  data: T;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  /**
   * Récupère le profil de l'utilisateur courant
   */
  getProfile(): Observable<UserProfile> {
    return this.http.get<ApiResponse<UserProfileResponse>>(`${this.baseUrl}/profile`).pipe(
      map(response => ({
        nom: response.data.nom,
        prenom: response.data.prenom,
        email: response.data.email,
        telephone: response.data.telephone
      }))
    );
  }

  /**
   * Met à jour le profil de l'utilisateur courant
   * @param profile Les données du profil à mettre à jour
   */
  updateProfile(profile: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<ApiResponse<UserProfileResponse>>(`${this.baseUrl}/profile`, profile).pipe(
      map(response => ({
        nom: response.data.nom,
        prenom: response.data.prenom,
        email: response.data.email,
        telephone: response.data.telephone
      }))
    );
  }

  /**
   * Change le mot de passe de l'utilisateur courant
   * @param request Contient l'ancien mot de passe et le nouveau
   */
  changePassword(request: ChangePasswordRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/profile/change-password`, request);
  }
}
