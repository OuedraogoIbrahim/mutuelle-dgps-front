import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  DemandeAgrement,
  PagedDemandesAgrement,
  ApprouverDemandeRequest,
  RejeterDemandeRequest,
  DemandeAgrementApiResponse,
  ApprobationResponse,
  RejetResponse,
  StatutDemandeAgrement
} from '../../models/demande-agrement/demande-agrement.model';
import { API_CONFIG } from '../auth';

/**
 * Service pour la gestion des demandes d'agrément (portail admin)
 * 🔐 Authentification requise: JWT Token (SUPER_ADMIN, ADMIN_DGPS)
 */
@Injectable({
  providedIn: 'root'
})
export class DemandeAgrementAdminService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl}/admin/demandes-agrement`;
  }

  /**
   * Liste toutes les demandes d'agrément avec pagination
   * Endpoint: GET /api/v1/admin/demandes-agrement
   * 
   * @param page - Numéro de page (commence à 0)
   * @param size - Taille de la page
   * @param nom - Filtre par nom (recherche partielle, optionnel)
   * @param statut - Filtre par statut (optionnel)
   * @returns Observable de la liste paginée
   */
  listerDemandes(page: number = 0, size: number = 10, nom?: string, statut?: StatutDemandeAgrement): Observable<PagedDemandesAgrement> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (nom && nom.trim()) {
      params = params.set('nom', nom.trim());
    }

    if (statut) {
      params = params.set('statut', statut);
    }

    return this.http.get<PagedDemandesAgrement>(this.apiUrl, { params });
  }

  /**
   * Récupère une demande par son ID
   * Endpoint: GET /api/v1/admin/demandes-agrement/{id}
   * 
   * @param id - ID de la demande
   * @returns Observable de la demande
   */
  getDemandeById(id: string): Observable<DemandeAgrementApiResponse> {
    return this.http.get<DemandeAgrementApiResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Recherche des demandes
   * Endpoint: GET /api/v1/admin/demandes-agrement/search
   * 
   * @param query - Terme de recherche
   * @param page - Numéro de page
   * @param size - Taille de la page
   * @returns Observable de la liste paginée
   */
  rechercherDemandes(query: string, page: number = 0, size: number = 10): Observable<PagedDemandesAgrement> {
    const params = new HttpParams()
      .set('query', query)
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PagedDemandesAgrement>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Approuve une demande d'agrément et crée automatiquement la mutuelle
   * Endpoint: POST /api/v1/admin/demandes-agrement/{id}/approuver
   * 
   * Actions automatiques:
   * - Crée la mutuelle avec statut ACTIVE et estAgreee = true
   * - Envoie un email d'approbation
   * - Lie la demande à la mutuelle créée
   * 
   * @param id - ID de la demande
   * @param request - Commentaire administratif (optionnel)
   * @returns Observable de la réponse d'approbation
   */
  approuverDemande(id: string, request: ApprouverDemandeRequest = {}): Observable<DemandeAgrementApiResponse<ApprobationResponse>> {
    return this.http.post<DemandeAgrementApiResponse<ApprobationResponse>>(
      `${this.apiUrl}/${id}/approuver`,
      request
    );
  }

  /**
   * Rejette une demande d'agrément avec justification
   * Endpoint: POST /api/v1/admin/demandes-agrement/{id}/rejeter
   * 
   * Actions automatiques:
   * - Passe le statut à REJETEE
   * - Envoie un email de rejet avec le motif
   * 
   * @param id - ID de la demande
   * @param request - Motif de rejet et commentaire
   * @returns Observable de la réponse de rejet
   */
  rejeterDemande(id: string, request: RejeterDemandeRequest): Observable<DemandeAgrementApiResponse<RejetResponse>> {
    return this.http.post<DemandeAgrementApiResponse<RejetResponse>>(
      `${this.apiUrl}/${id}/rejeter`,
      request
    );
  }

  /**
   * Marque une demande comme étant en cours d'examen
   * Endpoint: POST /api/v1/admin/demandes-agrement/{id}/examiner
   * 
   * @param id - ID de la demande
   * @returns Observable de la réponse
   */
  marquerEnExamen(id: string): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(`${this.apiUrl}/${id}/examiner`, {});
  }

  /**
   * Marque une demande comme ayant des documents incomplets
   * Endpoint: POST /api/v1/admin/demandes-agrement/{id}/documents-incomplets
   * 
   * @param id - ID de la demande
   * @param commentaire - Commentaire expliquant les documents manquants
   * @returns Observable de la réponse
   */
  marquerDocumentsIncomplets(id: string, commentaire: string): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/${id}/documents-incomplets`,
      { commentaire }
    );
  }

  /**
   * Télécharge un document
   * Endpoint: GET /api/v1/admin/demandes-agrement/documents/{documentId}/download
   * 
   * @param documentId - ID du document
   * @returns Observable du blob du fichier
   */
  downloadDocument(documentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/documents/${documentId}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Visualise un document inline (PDF)
   * Endpoint: GET /api/v1/admin/demandes-agrement/documents/{documentId}/view
   * 
   * @param documentId - ID du document
   * @returns URL pour visualisation dans iframe ou nouvel onglet
   */
  getDocumentViewUrl(documentId: string): string {
    return `${this.apiUrl}/documents/${documentId}/view`;
  }

  /**
   * Charge un document en blob pour visualisation inline
   * Endpoint: GET /api/v1/admin/demandes-agrement/documents/{documentId}/view
   * 
   * @param documentId - ID du document
   * @returns Observable du blob du fichier
   */
  viewDocumentBlob(documentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/documents/${documentId}/view`, {
      responseType: 'blob'
    });
  }

  /**
   * Obtient les statistiques des demandes
   * Endpoint: GET /api/v1/admin/demandes-agrement/statistiques
   * 
   * @returns Observable des statistiques
   */
  getStatistiques(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistiques`);
  }
}
