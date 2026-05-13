import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, map, catchError } from 'rxjs/operators';
import { API_CONFIG } from '@mutuelle/core';
import {
  OperationResponse,
  OperationRequest,
  OperationListResponse,
  OperationListResponsePaginated,
  NatureOperationResponse,
  OperationFilterRequest,
  OperationStatistiques
} from './comptabilite.models';

@Injectable({
  providedIn: 'root'
})
export class ComptabiliteService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelle/comptabilite`;
  }

  // RÃ©cupÃ©rer la liste des opÃ©rations avec filtres intÃ©grÃ©s
  getOperations(
    page: number = 0, 
    size: number = 10, 
    sort: string = 'dateOperation,desc',
    libelle?: string,
    dateDebut?: string,
    dateFin?: string,
    sens?: 'RECETTE' | 'DEPENSE'
  ): Observable<OperationListResponsePaginated> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    // Ajouter les filtres optionnels
    if (libelle) params = params.set('libelle', libelle);
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);
    if (sens) params = params.set('sens', sens);

    return this.http.get<{ data: OperationResponse[], success: boolean, currentPage: number, totalPages: number, totalItems: number }>(`${this.baseUrl}/operations`, { params }).pipe(
      tap(response => {
      }),
      map(response => ({
        content: response.data || [],
        pageable: {
          pageNumber: response.currentPage || 0,
          pageSize: size,
          sort: { empty: false, sorted: true, unsorted: false }
        },
        totalElements: response.totalItems || 0,
        totalPages: response.totalPages || 0,
        first: response.currentPage === 0,
        last: response.currentPage >= (response.totalPages - 1),
        number: response.currentPage || 0,
        size: size,
        numberOfElements: response.data?.length || 0
      })),
      tap(mapped => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // CrÃ©er une nouvelle opÃ©ration
  createOperation(request: OperationRequest): Observable<OperationResponse> {
    return this.http.post<OperationResponse>(`${this.baseUrl}/operations`, request);
  }

  // Filtrer les opÃ©rations par date
  getOperationsByDateRange(dateDebut: string, dateFin: string): Observable<OperationResponse[]> {
    let params = new HttpParams()
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);

    return this.http.get<{ data: OperationResponse[], success: boolean } | OperationResponse[]>(`${this.baseUrl}/operations/daterange`, { params }).pipe(
      tap(response => {
      }),
      map(response => {
        // GÃ©rer les deux formats possibles
        if (Array.isArray(response)) {
          return response;
        }
        return response?.data || [];
      }),
      tap(operations => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // Filtrer les opÃ©rations par sens (RECETTE/DEPENSE)
  getOperationsBySens(type: 'RECETTE' | 'DEPENSE'): Observable<OperationResponse[]> {
    let params = new HttpParams().set('type', type);

    return this.http.get<{ data: OperationResponse[], success: boolean } | OperationResponse[]>(`${this.baseUrl}/operations/sens`, { params }).pipe(
      tap(response => {
      }),
      map(response => {
        // GÃ©rer les deux formats possibles
        if (Array.isArray(response)) {
          return response;
        }
        return response?.data || [];
      }),
      tap(operations => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // RÃ©cupÃ©rer une opÃ©ration par ID
  getOperationById(operationId: string): Observable<OperationResponse> {
    return this.http.get<{ data: OperationResponse, success: boolean } | OperationResponse>(`${this.baseUrl}/operations/${operationId}`).pipe(
      tap(response => {
      }),
      map(response => {
        // GÃ©rer les deux formats possibles
        if ('id' in response && 'montant' in response) {
          return response;
        }
        return response.data || {};
      }),
      tap(operation => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // RÃ©cupÃ©rer le journal comptable complet
  getJournal(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/journal`);
  }

  // RÃ©cupÃ©rer le journal pour une pÃ©riode
  getJournalByDateRange(dateDebut: string, dateFin: string): Observable<any> {
    let params = new HttpParams()
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);

    return this.http.get<any>(`${this.baseUrl}/journal/dates`, { params });
  }

  // RÃ©cupÃ©rer les natures d'opÃ©rations
  getNatures(): Observable<NatureOperationResponse[]> {
    return this.http.get<{ data: NatureOperationResponse[], success: boolean }>(`${this.baseUrl}/natures`).pipe(
      tap(response => {
      }),
      map(response => response.data || [])
    );
  }

  // RÃ©cupÃ©rer une nature par ID
  getNatureById(id: number): Observable<NatureOperationResponse> {
    return this.http.get<NatureOperationResponse>(`${this.baseUrl}/natures/${id}`);
  }

  // CrÃ©er une nature d'opÃ©ration
  createNature(nature: Omit<NatureOperationResponse, 'id' | 'estActif'>): Observable<NatureOperationResponse> {
    return this.http.post<NatureOperationResponse>(`${this.baseUrl}/natures`, nature).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        // Erreurs de validation (400)
        if (error.status === 400 && error.error?.errors) {
        }
        // Erreurs mÃ©tier (409, 422, etc.)
        else if (error.error?.message) {
        }
        // Erreur rÃ©seau
        else if (!error.status) {
        }
        
        return throwError(() => error);
      })
    );
  }

  // Modifier une nature d'opÃ©ration
  updateNature(id: number, nature: Omit<NatureOperationResponse, 'id' | 'estActif'>): Observable<NatureOperationResponse> {
    return this.http.put<NatureOperationResponse>(`${this.baseUrl}/natures/${id}`, nature).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        // Erreurs de validation (400)
        if (error.status === 400 && error.error?.errors) {
        }
        // Erreurs mÃ©tier (409, 422, etc.)
        else if (error.error?.message) {
        }
        // Erreur rÃ©seau
        else if (!error.status) {
        }
        
        return throwError(() => error);
      })
    );
  }

  // Toggle le statut d'une nature d'opÃ©ration
  toggleNatureStatus(id: number): Observable<NatureOperationResponse> {
    return this.http.put<NatureOperationResponse>(`${this.baseUrl}/natures/${id}/toggle`, {}).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        if (error.error?.message) {
        } else if (!error.status) {
        }
        
        return throwError(() => error);
      })
    );
  }

  // Supprimer/DÃ©sactiver une nature d'opÃ©ration
  deleteNature(id: number): Observable<NatureOperationResponse> {
    return this.http.delete<NatureOperationResponse>(`${this.baseUrl}/natures/${id}`).pipe(
      tap(response => {
      }),
      catchError(error => {
        
        if (error.error?.message) {
        } else if (!error.status) {
        }
        
        return throwError(() => error);
      })
    );
  }

  // Filtrer les natures par sens (RECETTE/DEPENSE)
  getNaturesBySens(type: 'RECETTE' | 'DEPENSE'): Observable<NatureOperationResponse[]> {
    let params = new HttpParams().set('type', type);

    return this.http.get<NatureOperationResponse[]>(`${this.baseUrl}/natures/sens`, { params });
  }

  // Obtenir les statistiques
  getStatistiques(dateDebut?: string, dateFin?: string): Observable<OperationStatistiques> {
    let params = new HttpParams();
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);

    return this.http.get<{ data: OperationStatistiques, success: boolean }>(`${this.baseUrl}/statistiques`, { params }).pipe(
      tap(response => {
      }),
      map(response => response.data || {}),
      tap(stats => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // Exporter les opÃ©rations en Excel
  exportOperations(type?: 'RECETTE' | 'DEPENSE', dateDebut?: string, dateFin?: string): Observable<Blob> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);

    return this.http.get(`${this.baseUrl}/export/operations`, { 
      params,
      responseType: 'blob'
    }).pipe(
      tap(response => {
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

}

