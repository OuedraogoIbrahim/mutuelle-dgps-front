import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ConventionUnionCentreSanteResponse,
  ConventionUnionListResponse,
  ConventionUnionFilters
} from '../models/convention-union.model';

@Injectable({
  providedIn: 'root'
})
export class ConventionUnionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/centre-sante/conventions-union`;

  /**
   * Récupère les conventions union du centre de santé avec filtres et pagination
   * GET /api/v1/centre-sante/conventions-union
   */
  getConventionsUnion(filters: ConventionUnionFilters = {}): Observable<ConventionUnionListResponse> {
    let params = new HttpParams();

    // Ajouter les paramètres de pagination
    params = params.set('page', (filters.page ?? 0).toString());
    params = params.set('size', (filters.size ?? 20).toString());
    params = params.set('sort', filters.sort ?? 'dateDebut,desc');

    // Ajouter les filtres optionnels
    if (filters.reference) {
      params = params.set('reference', filters.reference);
    }
    if (filters.unionId) {
      params = params.set('unionId', filters.unionId);
    }
    if (filters.dateDebutMin) {
      params = params.set('dateDebutMin', filters.dateDebutMin);
    }
    if (filters.dateDebutMax) {
      params = params.set('dateDebutMax', filters.dateDebutMax);
    }
    if (filters.estActif !== undefined) {
      params = params.set('estActif', filters.estActif.toString());
    }

    return this.http.get<ConventionUnionListResponse>(this.apiUrl, { params });
  }

  /**
   * Télécharge le fichier d'une convention union
   * GET /api/v1/centre-sante/conventions-union/{conventionId}/fichier
   */
  downloadConventionFile(conventionId: string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${conventionId}/fichier`,
      { responseType: 'blob' }
    );
  }
}
