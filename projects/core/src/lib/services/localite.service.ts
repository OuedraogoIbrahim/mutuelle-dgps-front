import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import {
  Localite,
  CreateLocaliteRequest,
  UpdateLocaliteRequest,
  PagedLocalitesResponse,
} from '../models/localite.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root',
})
export class LocaliteService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/localites`;
  }

  /**
   * Récupère la liste paginée des localités de la mutuelle.
   * Le mutuelleId est extrait automatiquement du token JWT.
   */
  getLocalites(
    page: number = 0,
    size: number = 10,
    sort: string = 'nom,asc'
  ): Observable<PagedLocalitesResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    console.log('Fetching localites with params:', { page, size, sort });

    return this.http
      .get<PagedLocalitesResponse>(this.baseUrl, { params })
      .pipe(
        tap((response) =>
          console.log('Localites fetched successfully:', response)
        ),
        catchError((error) => {
          console.error('Error fetching localites:', error);
          throw error;
        })
      );
  }

  /**
   * Récupère une localité spécifique par son ID.
   */
  getLocaliteById(id: string): Observable<Localite> {
    console.log('Fetching localite by ID:', id);

    return this.http.get<Localite>(`${this.baseUrl}/${id}`).pipe(
      tap((localite) => console.log('Localite fetched successfully:', localite)),
      catchError((error) => {
        console.error('Error fetching localite:', error);
        throw error;
      })
    );
  }

  /**
   * Crée une nouvelle localité.
   */
  createLocalite(
    request: CreateLocaliteRequest
  ): Observable<Localite> {
    console.log('Creating localite with request:', request);

    return this.http.post<Localite>(this.baseUrl, request).pipe(
      tap((localite) => console.log('Localite created successfully:', localite)),
      catchError((error) => {
        console.error('Error creating localite:', error);
        throw error;
      })
    );
  }

  /**
   * Met à jour une localité existante.
   */
  updateLocalite(
    id: string,
    request: UpdateLocaliteRequest
  ): Observable<Localite> {
    console.log('Updating localite with ID:', id, 'Request:', request);

    return this.http.put<Localite>(`${this.baseUrl}/${id}`, request).pipe(
      tap((localite) => console.log('Localite updated successfully:', localite)),
      catchError((error) => {
        console.error('Error updating localite:', error);
        throw error;
      })
    );
  }

  /**
   * Supprime une localité.
   * La suppression échoue si des adhérents ou personnes à charge sont liés.
   */
  deleteLocalite(id: string): Observable<void> {
    console.log('Deleting localite with ID:', id);

    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => console.log('Localite deleted successfully')),
      catchError((error) => {
        console.error('Error deleting localite:', error);
        throw error;
      })
    );
  }
}
