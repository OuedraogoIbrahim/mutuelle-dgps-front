import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../auth';
import { Actualite, ActualitePageResponse, CreateActualiteRequest, UpdateActualiteRequest, StatutActualite } from '../../models/actualite.model';

@Injectable({
  providedIn: 'root'
})
export class ActualiteService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/mutuelles/actualites`;

  getActualites(page: number = 0, size: number = 10, statut?: StatutActualite): Observable<ActualitePageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (statut) {
      params = params.set('statut', statut);
    }

    return this.http.get<ActualitePageResponse>(this.baseUrl, { params });
  }

  getActualiteById(id: string): Observable<Actualite> {
    return this.http.get<Actualite>(`${this.baseUrl}/${id}`);
  }

  createActualite(data: CreateActualiteRequest | FormData): Observable<Actualite> {
    return this.http.post<Actualite>(this.baseUrl, data);
  }

  updateActualite(id: string, data: UpdateActualiteRequest): Observable<Actualite> {
    return this.http.put<Actualite>(`${this.baseUrl}/${id}`, data);
  }

  updateActualiteImage(id: string, formData: FormData): Observable<Actualite> {
    return this.http.put<Actualite>(`${this.baseUrl}/${id}/image`, formData);
  }

  getActualiteImage(id: string): string {
    return `${this.baseUrl}/${id}/image`;
  }

  deleteActualite(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  soumettreActualite(id: string): Observable<Actualite> {
    return this.http.post<Actualite>(`${this.baseUrl}/${id}/soumettre`, {});
  }
}
