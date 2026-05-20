import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { DemandeAgrement } from '../models/demande-agrement.models';

export interface DemandesApprouveesResponse {
  success: boolean;
  data: DemandeAgrement[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

export interface ValidationResponse {
  success: boolean;
  message: string;
  data: DemandeAgrement;
}

export interface RejetRequest {
  motifRejet: string;
}

@Injectable({
  providedIn: 'root'
})
export class ValidateurAgrementService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/validateur-agrement`;

  /**
   * Récupère la liste des demandes approuvées
   */
  getDemandesApprouvees(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'dateSoumission',
    sortDir: 'asc' | 'desc' = 'desc'
  ): Observable<DemandesApprouveesResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    const url = `${this.apiUrl}/demandes-approuvees`;

    return this.http.get<DemandesApprouveesResponse>(url, { params }).pipe(
      tap(response => {
      })
    );
  }

  /**
   * Récupère les détails d'une demande approuvée
   * Utilise l'endpoint COTEMS pour récupérer les documents complets
   */
  getDemandeById(id: string): Observable<{ success: boolean; data: DemandeAgrement }> {
    return this.http.get<{ success: boolean; data: DemandeAgrement }>(
      `${environment.apiUrl}/cotems/demandes-agrement/${id}`
    );
  }

  /**
   * Valide définitivement une demande approuvée
   */
  validerDemande(id: string, payload?: { domaineActivite?: string }): Observable<ValidationResponse> {
    return this.http.post<ValidationResponse>(
      `${this.apiUrl}/valider/${id}`,
      payload || {}
    );
  }

  /**
   * Rejette une demande approuvée avec un motif
   */
  rejeterDemande(id: string, motifRejet: string): Observable<ValidationResponse> {
    const body: RejetRequest = { motifRejet };
    return this.http.post<ValidationResponse>(
      `${this.apiUrl}/rejeter/${id}`,
      body
    );
  }
}

