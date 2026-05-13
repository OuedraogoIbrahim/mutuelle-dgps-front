import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ConventionUnionRequest,
  ConventionUnionResponse,
  ConventionListResponse,
  CentresSanteListResponse,
  CentreSante,
  Federation
} from '../models/convention.model';
import { ReferentielPublicService, ReferentielResponse } from '@mutuelle/core';

@Injectable({
  providedIn: 'root'
})
export class ConventionService {
  private http = inject(HttpClient);
  private referentielService = inject(ReferentielPublicService);
  private apiUrl = `${environment.apiUrl}/union/conventions`;
  private centresUrl = `${environment.apiUrl}/organisations/centres-sante`;

  /**
   * Crée une nouvelle convention avec upload de fichier
   * POST /api/v1/union/conventions
   */
  create(dto: ConventionUnionRequest, file?: File): Observable<ConventionUnionResponse> {
    const formData = new FormData();
    
    // Ajouter le DTO JSON comme Blob (important pour multipart/form-data)
    const dtoBlob = new Blob([JSON.stringify(dto)], { type: 'application/json' });
    formData.append('convention', dtoBlob);
    
    // Ajouter le fichier si fourni
    if (file) {
      formData.append('fichier', file);
    }

    return this.http.post<ConventionUnionResponse>(this.apiUrl, formData);
  }

  /**
   * Récupère toutes les conventions de l'union connectée avec pagination
   * GET /api/v1/union/conventions
   */
  getAll(
    reference?: string,
    dateDebut?: string,
    centreSanteId?: string,
    federationId?: string,
    page: number = 0,
    size: number = 20,
    sort: string = 'dateDebut,desc'
  ): Observable<ConventionListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (reference) {
      params = params.set('reference', reference);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (centreSanteId) {
      params = params.set('centreSanteId', centreSanteId);
    }
    if (federationId) {
      params = params.set('federationId', federationId);
    }

    return this.http.get<ConventionListResponse>(this.apiUrl, { params });
  }

  /**
   * Récupère une convention par ID
   * GET /api/v1/union/conventions/{id}
   */
  getById(id: string): Observable<ConventionUnionResponse> {
    return this.http.get<ConventionUnionResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Met à jour une convention
   * PUT /api/v1/union/conventions/{id}
   */
  update(id: string, dto: ConventionUnionRequest, file?: File): Observable<ConventionUnionResponse> {
    const formData = new FormData();
    
    // Ajouter le DTO JSON comme Blob (important pour multipart/form-data)
    const dtoBlob = new Blob([JSON.stringify(dto)], { type: 'application/json' });
    formData.append('convention', dtoBlob);
    
    if (file) {
      formData.append('fichier', file);
    }

    return this.http.put<ConventionUnionResponse>(`${this.apiUrl}/${id}`, formData);
  }

  /**
   * Télécharge le fichier d'une convention
   * GET /api/v1/union/conventions/{id}/fichier
   */
  downloadFile(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/fichier`, { responseType: 'blob' });
  }

  /**
   * Active/Désactive une convention
   * PUT /api/v1/union/conventions/{id}/toggle-actif
   */
  toggleActif(id: string): Observable<ConventionUnionResponse> {
    return this.http.put<ConventionUnionResponse>(
      `${this.apiUrl}/${id}/toggle-actif`,
      {}
    );
  }

  /**
   * Supprime une convention
   * DELETE /api/v1/union/conventions/{id}
   */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Récupère tous les centres de santé
   * GET /api/v1/organisations/centres-sante
   */
  getCentresSante(): Observable<CentresSanteListResponse> {
    return this.http.get<CentresSanteListResponse>(this.centresUrl);
  }

  /**
   * Récupère toutes les fédérations
   * GET /api/public/referentiels/federations
   */
  getFederations(): Observable<ReferentielResponse<Federation>> {
    return this.referentielService.getAllFederations();
  }
}
