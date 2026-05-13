import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from 'ui-kit';

export interface PublicActualiteDTO {
  id: string;
  titre: string;
  contenu: string;
  image: string | null;
  statut: 'PUBLIE';
  datePublication: string;
  createdAt: string;
  mutuelleId: string;
  mutuelleNom: string;
  mutuelleCode: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PublicActualitesService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private apiUrl = `${this.config.apiUrl.replace('/api/v1', '')}/api/public/actualites`;

  /**
   * Récupère toutes les actualités publiées
   */
  getActualites(page: number = 0, size: number = 10): Observable<PagedResponse<PublicActualiteDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PagedResponse<PublicActualiteDTO>>(this.apiUrl, { params });
  }

  /**
   * Récupère les détails d'une actualité
   */
  getActualiteById(id: string): Observable<PublicActualiteDTO> {
    return this.http.get<PublicActualiteDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Récupère les actualités d'une mutuelle spécifique
   */
  getActualitesByMutuelle(mutuelleId: string, page: number = 0, size: number = 10): Observable<PagedResponse<PublicActualiteDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PagedResponse<PublicActualiteDTO>>(
      `${this.apiUrl}/mutuelle/${mutuelleId}`,
      { params }
    );
  }
}
