import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, map, catchError } from 'rxjs/operators';
import { API_CONFIG } from '@mutuelle/core';
import {
  ConventionIntermutuelle,
  ConventionCreateRequest,
  ConventionCreateResponse,
  ConventionUpdateRequest,
  ConventionListResponse,
  MutuellesListResponse
} from './intermutualite.models';

@Injectable({
  providedIn: 'root'
})
export class IntermutualiteService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelle/conventions-intermutuelle`;
  }

  private get mutuellesPublicUrl(): string {
    // Endpoint public pour listrer les mutuelles sans authentification
    return `${this.apiConfig.apiUrl}`.replace('/api/v1', '').concat('/api/public/mutuelles');
  }

  /**
   * RÃ©cupÃ©rer la liste paginÃ©e des conventions
   */
  getConventions(
    page: number = 0,
    size: number = 10,
    sort: string = 'dateSignature,desc'
  ): Observable<ConventionListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    return this.http.get<ConventionListResponse>(`${this.baseUrl}`, { params }).pipe(
      tap(response => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * RÃ©cupÃ©rer une convention par ID
   */
  getConventionById(id: string): Observable<ConventionIntermutuelle> {
    return this.http.get<ConventionIntermutuelle>(`${this.baseUrl}/${id}`).pipe(
      tap(response => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * CrÃ©er une ou plusieurs conventions (batch)
   */
  createConventions(request: ConventionCreateRequest): Observable<ConventionCreateResponse> {
    return this.http.post<ConventionCreateResponse>(`${this.baseUrl}`, request).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        if (error.status === 400 && error.error?.errors) {
        } else if (error.error?.message) {
        } else if (!error.status) {
        }
        
        return throwError(() => error);
      })
    );
  }

  /**
   * Modifier une convention (seul le crÃ©ateur peut le faire)
   */
  updateConvention(id: string, request: ConventionUpdateRequest): Observable<ConventionIntermutuelle> {
    return this.http.put<ConventionIntermutuelle>(`${this.baseUrl}/${id}`, request).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        if (error.status === 403) {
        } else if (error.error?.message) {
        }
        
        return throwError(() => error);
      })
    );
  }

  /**
   * Basculer le statut d'une convention (crÃ©ateur ET partenaire peuvent le faire)
   */
  toggleConventionStatus(id: string): Observable<ConventionIntermutuelle> {
    return this.http.put<ConventionIntermutuelle>(`${this.baseUrl}/${id}/toggle`, {}).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        if (error.error?.message) {
        }
        
        return throwError(() => error);
      })
    );
  }

  /**
   * RÃ©cupÃ©rer la liste des mutuelles (endpoint public, sans authentification)
   */
  getMutuelles(page: number = 0, size: number = 100, nom?: string): Observable<MutuellesListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (nom) {
      params = params.set('nom', nom);
    }

    return this.http.get<MutuellesListResponse>(`${this.mutuellesPublicUrl}`, { params }).pipe(
      tap(response => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }
}

