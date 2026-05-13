import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  OrganisationsActualiteCreateDTO,
  OrganisationsActualiteUpdateDTO,
  OrganisationsActualitesResponse,
  OrganisationsActualiteSingleResponse,
  OrganisationsActualiteDeleteResponse
} from '../models/organisations-actualites.models';

@Injectable({
  providedIn: 'root'
})
export class OrganisationsActualitesService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/organisations/actualites`;

  /**
   * Crée une nouvelle actualité pour l'organisation de l'utilisateur
   * Supporte l'upload d'une image optionnelle via multipart form data
   */
  createActualite(dto: OrganisationsActualiteCreateDTO, imageFile?: File): Observable<OrganisationsActualiteSingleResponse> {
    const formData = new FormData();
    formData.append('actualite', JSON.stringify(dto));
    
    if (imageFile) {
      formData.append('image', imageFile);
    }

    return this.http.post<OrganisationsActualiteSingleResponse>(this.apiUrl, formData);
  }

  /**
   * Récupère toutes les actualités de l'organisation de l'utilisateur
   */
  getActualites(page: number = 0, size: number = 10): Observable<OrganisationsActualitesResponse> {
    let params = new HttpParams();
    params = params.set('page', page.toString());
    params = params.set('size', size.toString());

    return this.http.get<OrganisationsActualitesResponse>(this.apiUrl, { params });
  }

  /**
   * Récupère une actualité spécifique
   */
  getActualiteById(actualiteId: string): Observable<OrganisationsActualiteSingleResponse> {
    return this.http.get<OrganisationsActualiteSingleResponse>(`${this.apiUrl}/${actualiteId}`);
  }

  /**
   * Met à jour une actualité
   * Supporte la mise à jour de l'image via multipart form data
   */
  updateActualite(actualiteId: string, dto: OrganisationsActualiteUpdateDTO, imageFile?: File): Observable<OrganisationsActualiteSingleResponse> {
    const formData = new FormData();
    formData.append('actualite', JSON.stringify(dto));
    
    if (imageFile) {
      formData.append('image', imageFile);
    }

    return this.http.put<OrganisationsActualiteSingleResponse>(`${this.apiUrl}/${actualiteId}`, formData);
  }

  /**
   * Publie une actualité (passe le statut à PUBLIE)
   */
  publishActualite(actualiteId: string): Observable<OrganisationsActualiteSingleResponse> {
    return this.http.post<OrganisationsActualiteSingleResponse>(`${this.apiUrl}/${actualiteId}/soumettre`, {});
  }

  /**
   * Supprime une actualité
   */
  deleteActualite(actualiteId: string): Observable<OrganisationsActualiteDeleteResponse> {
    return this.http.delete<OrganisationsActualiteDeleteResponse>(`${this.apiUrl}/${actualiteId}`);
  }
}
