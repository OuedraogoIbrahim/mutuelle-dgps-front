import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { API_CONFIG } from './auth';
import {
  ServiceMutuelle,
  CreateServiceRequest,
  UpdateServiceRequest,
  PagedServicesResponse,
  ApiResponse
} from '../models/service-mutuelle.model';

@Injectable({
  providedIn: 'root'
})
export class ServiceMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/services`;
  }

  /**
   * Liste tous les services (standards + personnalisés de la mutuelle)
   */
  getServices(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'libelle',
    direction: string = 'ASC'
  ): Observable<PagedServicesResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<PagedServicesResponse>(this.baseUrl, { params }).pipe(
      tap(response => {
        console.log('📋 GET /mutuelles/services - Réponse:', response);
        console.log('📊 Nombre de services:', response.data?.length || 0);
        console.log('📄 Page:', response.currentPage, '| Total pages:', response.totalPages, '| Total éléments:', response.totalItems);
      })
    );
  }

  /**
   * Récupère un service par son ID
   */
  getService(id: string): Observable<ServiceMutuelle> {
    return this.http.get<ApiResponse<ServiceMutuelle>>(`${this.baseUrl}/${id}`).pipe(
      tap(response => {
        console.log('📄 GET /mutuelles/services/' + id + ' - Réponse:', response);
      }),
      map(response => response.data)
    );
  }

  /**
   * Crée un nouveau service personnalisé
   */
  createService(data: CreateServiceRequest): Observable<ServiceMutuelle> {
    return this.http.post<ApiResponse<ServiceMutuelle>>(this.baseUrl, data).pipe(
      map(response => response.data)
    );
  }

  /**
   * Modifie un service personnalisé (uniquement si propriétaire)
   */
  updateService(id: string, data: UpdateServiceRequest): Observable<ServiceMutuelle> {
    return this.http.put<ApiResponse<ServiceMutuelle>>(`${this.baseUrl}/${id}`, data).pipe(
      map(response => response.data)
    );
  }

  /**
   * Active/Désactive un service personnalisé (uniquement si propriétaire)
   */
  toggleStatut(id: string): Observable<ServiceMutuelle> {
    return this.http.put<ApiResponse<ServiceMutuelle>>(`${this.baseUrl}/${id}/toggle-statut`, {}).pipe(
      map(response => response.data)
    );
  }

  /**
   * Supprime un service personnalisé (soft delete, uniquement si propriétaire)
   */
  deleteService(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
