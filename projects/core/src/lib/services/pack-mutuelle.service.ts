import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PackMutuelle, CreatePackRequest, UpdatePackRequest, PagedPacksResponse } from '../models/pack-mutuelle.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root'
})
export class PackMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/mutuelles/packs`;

  getPacks(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'createdAt',
    direction: string = 'DESC',
    statut?: string
  ): Observable<PagedPacksResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('direction', direction);

    if (statut) {
      params = params.set('statut', statut);
    }

    return this.http.get<PagedPacksResponse>(this.baseUrl, { params });
  }

  getPack(id: string): Observable<PackMutuelle> {
    return this.http.get<PackMutuelle>(`${this.baseUrl}/${id}`);
  }

  createPack(pack: CreatePackRequest): Observable<PackMutuelle> {
    return this.http.post<PackMutuelle>(this.baseUrl, pack);
  }

  updatePack(id: string, pack: UpdatePackRequest): Observable<PackMutuelle> {
    return this.http.put<PackMutuelle>(`${this.baseUrl}/${id}`, pack);
  }

  toggleStatut(id: string): Observable<PackMutuelle> {
    return this.http.put<PackMutuelle>(`${this.baseUrl}/${id}/toggle-statut`, {});
  }

  deletePack(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
