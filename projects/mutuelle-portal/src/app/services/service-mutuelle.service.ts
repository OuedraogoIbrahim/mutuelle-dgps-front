import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export interface ServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  estStandard: boolean;
  mutuelleId?: string;
  typeServiceId?: string;
  statut: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface ServiceMutuellePageResponse {
  success: boolean;
  data: ServiceMutuelle[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class ServiceMutuelleAPIService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/services`;
  }

  /**
   * Récupère la liste paginée des services de la mutuelle (standards + personnalisés)
   */
  getServices(
    page: number = 0,
    size: number = 1000,
    sort: string = 'libelle,asc',
    typeServiceId?: string,
    statut?: string
  ): Observable<ServiceMutuellePageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (typeServiceId) {
      params = params.set('typeServiceId', typeServiceId);
    }

    if (statut) {
      params = params.set('statut', statut);
    }

    return this.http.get<ServiceMutuellePageResponse>(this.baseUrl, { params });
  }

  /**
   * Récupère un service par son ID
   */
  getServiceById(id: string): Observable<ServiceMutuelle> {
    return this.http.get<ServiceMutuelle>(`${this.baseUrl}/${id}`);
  }

  /**
   * Récupère les services par type de service
   */
  getServicesByType(typeServiceId: string, page: number = 0, size: number = 1000): Observable<ServiceMutuellePageResponse> {
    return this.getServices(page, size, 'libelle,asc', typeServiceId);
  }
}
