import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { Bordereau, Paiement } from '../models/bordereau.models';

export interface BordereauFilters {
  centreSanteId?: string;
  statut?: string;
  dateDebut?: string;
  dateFin?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export interface BordereauListResponse {
  content: Bordereau[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
}

export interface PaiementRequest {
  montantPaye: number;
  modePaiement: string;
  referencePaiement?: string;
  commentaire?: string;
}

export interface RejetRequest {
  motifRejet: string;
}

@Injectable({
  providedIn: 'root'
})
export class BordereauService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/mutuelles/bordereaux`;

  /**
   * Récupère la liste des bordereaux avec filtres
   */
  getBordereaux(filters: BordereauFilters = {}): Observable<BordereauListResponse> {
    let params = new HttpParams();
    
    if (filters.centreSanteId) {
      params = params.set('centreSanteId', filters.centreSanteId);
    }
    if (filters.statut) {
      params = params.set('statut', filters.statut);
    }
    if (filters.dateDebut) {
      params = params.set('dateDebut', filters.dateDebut);
    }
    if (filters.dateFin) {
      params = params.set('dateFin', filters.dateFin);
    }
    if (filters.page !== undefined) {
      params = params.set('page', filters.page.toString());
    }
    if (filters.size !== undefined) {
      params = params.set('size', filters.size.toString());
    }
    if (filters.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }
    if (filters.sortDir) {
      params = params.set('sortDir', filters.sortDir);
    }

    return this.http.get<BordereauListResponse>(this.baseUrl, { params });
  }

  /**
   * Récupère un bordereau par son ID avec toutes ses lignes
   */
  getBordereau(id: string): Observable<Bordereau> {
    return this.http.get<Bordereau>(`${this.baseUrl}/${id}`);
  }

  /**
   * Approuve un bordereau
   */
  approuverBordereau(id: string): Observable<Bordereau> {
    return this.http.patch<Bordereau>(`${this.baseUrl}/${id}/approuver`, {});
  }

  /**
   * Rejette un bordereau
   */
  rejeterBordereau(id: string, request: RejetRequest): Observable<Bordereau> {
    return this.http.patch<Bordereau>(`${this.baseUrl}/${id}/rejeter`, request);
  }

  /**
   * Enregistre un paiement sur un bordereau
   */
  enregistrerPaiement(id: string, request: PaiementRequest): Observable<Bordereau> {
    return this.http.post<Bordereau>(`${this.baseUrl}/${id}/paiements`, request);
  }

  /**
   * Récupère l'historique des paiements d'un bordereau
   */
  getPaiements(id: string): Observable<Paiement[]> {
    return this.http.get<Paiement[]>(`${this.baseUrl}/${id}/paiements`);
  }

  /**
   * Récupère la liste des centres de santé (pour les filtres)
   */
  getCentresSante(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiConfig.apiUrl}/mutuelle/centres-sante`);
  }

  /**
   * Génère un bordereau à partir des actes en attente pour une période donnée
   */
  genererBordereau(centreSanteId: string | null, dateDebut: string, dateFin: string): Observable<Bordereau> {
    const url = centreSanteId 
      ? `${this.baseUrl}/centre-sante/${centreSanteId}`
      : `${this.baseUrl}`;
    
    return this.http.post<Bordereau>(url, { dateDebut, dateFin });
  }

  /**
   * Soumet un bordereau en brouillon (passe de BROUILLON à SOUMIS)
   */
  soumettreBodereau(bordereauId: string): Observable<Bordereau> {
    return this.http.patch<Bordereau>(`${this.baseUrl}/${bordereauId}/soumettre`, {});
  }
}
