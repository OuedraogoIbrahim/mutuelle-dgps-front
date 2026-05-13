import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Mutuelle, Province, Commune } from '../models/mutuelle.models';
import { API_BASE_URL } from '../config/api.config';

export interface PagedResponse<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface InitiativellesStats {
  mutuelles: number;
  unions: number;
  federations: number;
  total: number;
}

export interface InitiativesMutuellsResponse {
  page: {
    content: Mutuelle[];
    totalElements: number;
    totalPages: number;
  };
  stats: InitiativellesStats;
}

export interface InitiativesMutuellsListResponse {
  content: InitiativesMutuellsResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class InitiativeMutuelleService {
  private http = inject(HttpClient);
  private API_URL = 'http://localhost:8080/api/v1/initiatives-mutuelles';
  private apiBaseUrl = inject(API_BASE_URL, { optional: true }) || 'http://localhost:8080/api/v1';

  constructor() {
  }

  // RÃ©cupÃ©rer la liste paginÃ©e avec filtres (endpoint unifiÃ©)
  getInitiativesMutuelles(filters?: {
    type?: string,
    nom?: string,
    code?: string,
    page?: number,
    size?: number,
    sort?: string
  }): Observable<InitiativesMutuellsListResponse> {
    let params: any = {};
    if (filters) {
      if (filters.type) params.type = filters.type;
      if (filters.nom) params.nom = filters.nom;
      if (filters.code) params.code = filters.code;
      if (filters.page !== undefined) params.page = filters.page.toString();
      if (filters.size !== undefined) params.size = filters.size.toString();
      if (filters.sort) params.sort = filters.sort;
    }
    return this.http.get<InitiativesMutuellsListResponse>(`${this.API_URL}`, { params });
  }

  // RÃ©cupÃ©rer la liste paginÃ©e avec recherche avancÃ©e
  getInitiativesMutuellSearch(filters?: {
    code?: string,
    nom?: string,
    categorie?: string,
    regionId?: string,
    page?: number,
    size?: number,
    sort?: string
  }): Observable<PagedResponse<Mutuelle>> {
    let params: any = {};
    if (filters) {
      if (filters.code) params.code = filters.code;
      if (filters.nom) params.nom = filters.nom;
      if (filters.categorie) params.categorie = filters.categorie;
      if (filters.regionId) params.regionId = filters.regionId;
      if (filters.page !== undefined) params.page = filters.page.toString();
      if (filters.size !== undefined) params.size = filters.size.toString();
      if (filters.sort) params.sort = filters.sort;
    }
    return this.http.get<any>(`${this.API_URL}/search`, { params });
  }

  // RÃ©cupÃ©rer une initiative mutualiste par ID avec le type
  getInitiativeMutuellById(id: string, type: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${id}`, { 
      params: { type }
    });
  }

  // Modifier une initiative mutualiste avec le type
  updateInitiativeMutuelle(id: string, data: any, type: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/${id}`, data, { 
      params: { type }
    });
  }

  // Supprimer une initiative mutualiste
  deleteInitiativeMutuelle(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }

  // CrÃ©er une nouvelle initiative mutualiste avec le type
  createInitiativeMutuelle(data: any, type: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}`, data, { 
      params: { type }
    });
  }

  // RÃ©cupÃ©rer toutes les initiatives (non paginÃ©)
  getAllInitiativesMutuelles(): Observable<Mutuelle[]> {
    return this.http.get<Mutuelle[]>(`${this.API_URL}/all`);
  }

  // RÃ©cupÃ©rer toutes les fÃ©dÃ©rations
  getAllFederations(): Observable<any[]> {
    const url = `${this.apiBaseUrl}/federations`;
    return this.http.get<any>(url).pipe(
      map(response => {
        // Handle both paginated response and direct array
        const federations = response?.content || response || [];
        return federations;
      })
    );
  }

  // RÃ©cupÃ©rer toutes les provinces
  getAllProvinces(): Observable<Province[]> {
    const url = `${this.apiBaseUrl}/provinces`;
    return this.http.get<Province[]>(url).pipe(
      map(data => {
        return data || [];
      })
    );
  }

  // RÃ©cupÃ©rer toutes les communes
  getAllCommunes(): Observable<Commune[]> {
    const url = `${this.apiBaseUrl}/communes`;
    const params = new HttpParams().set('page', '0').set('size', '1000');
    return this.http.get<any>(url, { params }).pipe(
      tap(response => {
      }),
      map(response => {
        let communes = [];
        
        // VÃ©rifier si c'est une rÃ©ponse paginÃ©e
        if (response.content && Array.isArray(response.content)) {
          communes = response.content;
        } else if (Array.isArray(response)) {
          communes = response;
        } else {
        }
        
        return communes;
      })
    );
  }
}

