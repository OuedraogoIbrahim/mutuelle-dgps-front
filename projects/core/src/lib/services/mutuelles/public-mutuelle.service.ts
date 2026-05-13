import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  PublicMutuelleDTO,
  MutuellePage,
  MutuelleFilters,
  MutuelleTotalResponse
} from '../../models/mutuelles/public-mutuelle.model';
import { API_CONFIG } from '../auth';

/**
 * Service pour l'API publique des mutuelles
 * Pas d'authentification requise - retourne uniquement les mutuelles ACTIVES
 */
@Injectable({
  providedIn: 'root'
})
export class PublicMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl.replace('/api/v1', '')}/api/public/mutuelles`;
  }

  /**
   * Récupère la liste paginée des mutuelles actives
   * @param filters Filtres optionnels (page, size, nom, unionId, regionId, provinceId, communeId, federationId, type, agreee, structureAccompagnementId)
   * @returns Observable<MutuellePage>
   */
  getMutuelles(filters?: MutuelleFilters): Observable<MutuellePage> {
    let params = new HttpParams();

    if (filters) {
      if (filters.page !== undefined) {
        params = params.set('page', filters.page.toString());
      }
      if (filters.size !== undefined) {
        params = params.set('size', filters.size.toString());
      }
      if (filters.nom) {
        params = params.set('nom', filters.nom);
      }
      if (filters.unionId) {
        params = params.set('unionId', filters.unionId);
      }
      if (filters.regionId) {
        params = params.set('regionId', filters.regionId);
      }
      if (filters.provinceId) {
        params = params.set('provinceId', filters.provinceId);
      }
      if (filters.communeId) {
        params = params.set('communeId', filters.communeId);
      }
      if (filters.federationId) {
        params = params.set('federationId', filters.federationId);
      }
      if (filters.type) {
        params = params.set('type', filters.type);
      }
      if (filters.agreee !== undefined) {
        params = params.set('agreee', filters.agreee.toString());
      }
      if (filters.structureAccompagnementId) {
        params = params.set('structureAccompagnementId', filters.structureAccompagnementId);
      }
    }

    return this.http.get<MutuellePage>(this.apiUrl, { params });
  }

  /**
   * Récupère les détails d'une mutuelle par son ID
   * @param id UUID de la mutuelle
   * @returns Observable<PublicMutuelleDTO>
   * @throws 404 si la mutuelle n'existe pas ou n'est pas ACTIVE
   */
  getMutuelleById(id: string): Observable<PublicMutuelleDTO> {
    return this.http.get<PublicMutuelleDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Récupère le nombre total de mutuelles actives
   * @returns Observable<MutuelleTotalResponse>
   */
  getTotalMutuellesActives(): Observable<MutuelleTotalResponse> {
    return this.http.get<MutuelleTotalResponse>(`${this.apiUrl}/stats/total`);
  }
}
