import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export interface TypeServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
  mutuelleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypeServicePageResponse {
  success: boolean;
  content: TypeServiceMutuelle[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class TypeServiceMutuelleAPIService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/types-services`;
  }

  /**
   * Récupère la liste paginée des types de services de la mutuelle
   */
  getTypesServices(
    page: number = 0,
    size: number = 1000,
    sort: string = 'libelle,asc'
  ): Observable<TypeServicePageResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    return this.http.get<TypeServicePageResponse>(this.baseUrl, { params });
  }

  /**
   * Récupère un type de service par son ID
   */
  getTypeServiceById(id: string): Observable<TypeServiceMutuelle> {
    return this.http.get<TypeServiceMutuelle>(`${this.baseUrl}/${id}`);
  }
}
