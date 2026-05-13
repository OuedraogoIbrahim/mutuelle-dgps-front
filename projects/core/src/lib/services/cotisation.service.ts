import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from './auth';
import {
  Cotisation,
  CreateCotisationRequest,
  PagedCotisationsResponse,
} from '../models/cotisation.model';

@Injectable({
  providedIn: 'root',
})
export class CotisationService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/cotisations`;
  }

  /**
   * Récupère la liste paginée des cotisations avec filtres optionnels
   */
  getCotisations(
    page: number = 0,
    size: number = 20,
    sort: string = 'createdAt,desc',
    annee?: number,
    statut?: string,
    adherentId?: string,
    avecParrain?: boolean,
    personneAChargeId?: string,
    parrainId?: string
  ): Observable<PagedCotisationsResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (annee) params = params.set('annee', annee.toString());
    if (statut) params = params.set('statut', statut);
    if (adherentId) params = params.set('adherentId', adherentId);
    if (avecParrain !== undefined) params = params.set('avecParrain', avecParrain.toString());
    if (personneAChargeId) params = params.set('personneAChargeId', personneAChargeId);
    if (parrainId) params = params.set('parrainId', parrainId);

    return this.http.get<PagedCotisationsResponse>(this.baseUrl, { params });
  }

  /**
   * Récupère une cotisation par son ID
   */
  getCotisation(id: string): Observable<Cotisation> {
    return this.http.get<Cotisation>(`${this.baseUrl}/${id}`);
  }

  /**
   * Crée une nouvelle cotisation
   */
  createCotisation(data: CreateCotisationRequest): Observable<Cotisation> {
    return this.http.post<Cotisation>(this.baseUrl, data);
  }

  /**
   * Supprime une cotisation (soft delete)
   */
  deleteCotisation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
