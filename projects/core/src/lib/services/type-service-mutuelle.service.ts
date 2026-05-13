import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { API_CONFIG } from './auth';
import {
  TypeServiceMutuelle,
  CreateTypeServiceRequest,
  UpdateTypeServiceRequest,
  PagedTypesServiceResponse,
  ApiResponse
} from '../models/type-service-mutuelle.model';

@Injectable({
  providedIn: 'root'
})
export class TypeServiceMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/types-services`;
  }

  /**
   * Liste tous les types de service de la mutuelle
   */
  getTypesService(
    page: number = 0,
    size: number = 20,
    sort: string = 'createdAt,desc'
  ): Observable<PagedTypesServiceResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    return this.http.get<PagedTypesServiceResponse>(this.baseUrl, { params }).pipe(
      tap(response => {
        console.log('📋 GET /mutuelles/types-services - Réponse:', response);
        console.log('📊 Nombre de types:', response.content?.length || 0);
        console.log('📄 Page:', response.page.number, '| Total pages:', response.page.totalPages, '| Total éléments:', response.page.totalElements);
      })
    );
  }

  /**
   * Récupère un type de service par son ID
   */
  getTypeService(id: string): Observable<TypeServiceMutuelle> {
    return this.http.get<TypeServiceMutuelle>(`${this.baseUrl}/${id}`).pipe(
      tap(response => {
        console.log('📄 GET /mutuelles/types-services/' + id + ' - Réponse:', response);
      })
    );
  }

  /**
   * Crée un nouveau type de service
   */
  createTypeService(data: CreateTypeServiceRequest): Observable<TypeServiceMutuelle> {
    return this.http.post<TypeServiceMutuelle>(this.baseUrl, data);
  }

  /**
   * Modifie un type de service
   */
  updateTypeService(id: string, data: UpdateTypeServiceRequest): Observable<TypeServiceMutuelle> {
    return this.http.put<TypeServiceMutuelle>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Supprime un type de service (soft ou hard delete selon les liens)
   */
  deleteTypeService(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
