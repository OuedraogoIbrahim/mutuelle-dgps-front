import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import {
  Parrain,
  CreateParrainRequest,
  UpdateParrainRequest,
  PagedParrainsResponse,
  AddFilleulRequest,
  RemoveFilleulsRequest,
} from '../models/parrain.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root',
})
export class ParrainAPIService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/parrains`;
  }

  /**
   * Récupère la liste paginée des parrains de la mutuelle.
   * Le mutuelleId est extrait automatiquement du token JWT.
   */
  getParrains(
    page: number = 0,
    size: number = 10,
    sort: string = 'createdAt,desc'
  ): Observable<PagedParrainsResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    console.log('Fetching parrains with params:', { page, size, sort });

    return this.http
      .get<PagedParrainsResponse>(this.baseUrl, { params })
      .pipe(
        tap((response) =>
          console.log('Parrains fetched successfully:', response)
        ),
        catchError((error) => {
          console.error('Error fetching parrains:', error);
          throw error;
        })
      );
  }

  /**
   * Récupère un parrain spécifique par son ID.
   */
  getParrainById(id: string): Observable<Parrain> {
    console.log('Fetching parrain by ID:', id);

    return this.http.get<Parrain>(`${this.baseUrl}/${id}`).pipe(
      tap((parrain) => console.log('Parrain fetched successfully:', parrain)),
      catchError((error) => {
        console.error('Error fetching parrain:', error);
        throw error;
      })
    );
  }

  /**
   * Crée un nouveau parrain.
   * Le matricule est auto-généré au format PAR-XXX.
   */
  createParrain(
    request: CreateParrainRequest
  ): Observable<Parrain> {
    console.log('Creating parrain with request:', request);

    return this.http.post<Parrain>(this.baseUrl, request).pipe(
      tap((parrain) => console.log('Parrain created successfully:', parrain)),
      catchError((error) => {
        console.error('Error creating parrain:', error);
        throw error;
      })
    );
  }

  /**
   * Met à jour un parrain existant.
   * Le matricule ne peut pas être modifié.
   */
  updateParrain(
    id: string,
    request: UpdateParrainRequest
  ): Observable<Parrain> {
    console.log('Updating parrain with ID:', id, 'Request:', request);

    return this.http.put<Parrain>(`${this.baseUrl}/${id}`, request).pipe(
      tap((parrain) => console.log('Parrain updated successfully:', parrain)),
      catchError((error) => {
        console.error('Error updating parrain:', error);
        throw error;
      })
    );
  }

  /**
   * Supprime un parrain (soft delete).
   * Le parrain n'est pas physiquement supprimé, mais marqué comme supprimé.
   */
  deleteParrain(id: string): Observable<void> {
    console.log('Deleting parrain with ID:', id);

    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => console.log('Parrain deleted successfully')),
      catchError((error) => {
        console.error('Error deleting parrain:', error);
        throw error;
      })
    );
  }

  /**
   * Ajoute un filleul (adhérent ou personne à charge) à un parrain.
   */
  addFilleul(parrainId: string, request: AddFilleulRequest): Observable<void> {
    console.log('Adding filleul to parrain:', { parrainId, request });

    return this.http.post<void>(`${this.baseUrl}/${parrainId}/filleuls`, request).pipe(
      tap(() => console.log('Filleul added successfully')),
      catchError((error) => {
        console.error('Error adding filleul:', error);
        throw error;
      })
    );
  }

  /**
   * Retire un ou plusieurs filleuls d'un parrain.
   * Les filleuls peuvent être des adhérents ou des personnes à charge.
   */
  removeFilleuls(parrainId: string, request: RemoveFilleulsRequest): Observable<void> {
    console.log('Removing filleuls from parrain:', { parrainId, request });

    return this.http.post<void>(`${this.baseUrl}/${parrainId}/filleuls/retirer`, request).pipe(
      tap(() => console.log('Filleuls removed successfully')),
      catchError((error) => {
        console.error('Error removing filleuls:', error);
        throw error;
      })
    );
  }
}
