import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  DemandeAgrement,
  CreateDemandeAgrementMutuelleRequest,
  DemandeAgrementApiResponse
} from '../../models/demande-agrement/demande-agrement.model';
import { API_CONFIG } from '../auth';

/**
 * Service pour la gestion des demandes d'agrément (portail mutuelle)
 * ✅ Authentification requise (token JWT)
 */
@Injectable({
  providedIn: 'root'
})
export class DemandeAgrementMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelle/demande-agrement`;
  }

  /**
   * Crée une demande d'agrément pour la mutuelle connectée
   * Endpoint: POST /api/v1/mutuelle/demande-agrement?domaineActivite=...
   * Les informations sont automatiquement pré-remplies depuis la mutuelle connectée
   * 
   * @param request - Données optionnelles (domaineActivite, etc.)
   * @returns Observable de la demande créée
   */
  creerDemande(request?: CreateDemandeAgrementMutuelleRequest): Observable<DemandeAgrementApiResponse> {
    const url = this.apiUrl;
    console.log('🌐 Service - URL:', url);
    console.log('📤 Service - POST:', url, 'Data:', request || {});
    
    // Construire les paramètres de requête (query params)
    let params = new HttpParams();
    if (request?.domaineActivite) {
      params = params.set('domaineActivite', request.domaineActivite);
    }
    
    return this.http.post<DemandeAgrementApiResponse>(url, request || {}, { params });
  }

  /**
   * Upload un document pour une demande de la mutuelle connectée
   * Endpoint: POST /api/v1/mutuelle/demande-agrement/{demandeId}/documents/{typeDocument}
   * 
   * @param demandeId - ID de la demande
   * @param typeDocument - Type du document (STATUTS, REGLEMENT_INTERIEUR, etc.)
   * @param file - Fichier à uploader
   * @returns Observable de la réponse
   */
  uploadDocument(demandeId: string, typeDocument: string, file: File): Observable<DemandeAgrementApiResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/${demandeId}/documents/${typeDocument}`,
      formData
    );
  }

  /**
   * Récupère la demande d'agrément de la mutuelle connectée
   * Endpoint: GET /api/v1/mutuelle/demande-agrement
   * 
   * @returns Observable de la demande
   */
  getMaDemande(): Observable<DemandeAgrementApiResponse> {
    return this.http.get<DemandeAgrementApiResponse>(this.apiUrl);
  }

  /**
   * Récupère une demande par son ID (doit appartenir à la mutuelle connectée)
   * Endpoint: GET /api/v1/mutuelles/demandes-agrement/{id}
   * 
   * @param id - ID de la demande
   * @returns Observable de la demande
   */
  getDemandeById(id: string): Observable<DemandeAgrementApiResponse> {
    return this.http.get<DemandeAgrementApiResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Met à jour une demande d'agrément (avant validation)
   * Endpoint: PUT /api/v1/mutuelles/demandes-agrement/{id}
   * 
   * @param id - ID de la demande
   * @param request - Données à mettre à jour
   * @returns Observable de la demande mise à jour
   */
  updateDemande(id: string, request: Partial<CreateDemandeAgrementMutuelleRequest>): Observable<DemandeAgrementApiResponse> {
    return this.http.put<DemandeAgrementApiResponse>(`${this.apiUrl}/${id}`, request);
  }

  /**
   * Supprime un document de la demande
   * Endpoint: DELETE /api/v1/mutuelles/demandes-agrement/{demandeId}/documents/{documentId}
   * 
   * @param demandeId - ID de la demande
   * @param documentId - ID du document à supprimer
   * @returns Observable de la réponse
   */
  deleteDocument(demandeId: string, documentId: string): Observable<DemandeAgrementApiResponse> {
    return this.http.delete<DemandeAgrementApiResponse>(
      `${this.apiUrl}/${demandeId}/documents/${documentId}`
    );
  }

  /**
   * Télécharge un document
   * Endpoint: GET /api/v1/mutuelle/demande-agrement/{demandeId}/documents/{documentId}/download
   * 
   * @param demandeId - ID de la demande
   * @param documentId - ID du document
   * @returns Observable du blob du fichier
   */
  downloadDocument(demandeId: string, documentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${demandeId}/documents/${documentId}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Prévisualise un document
   * Endpoint: GET /api/v1/mutuelle/demande-agrement/{demandeId}/documents/{documentId}/preview
   * 
   * @param demandeId - ID de la demande
   * @param documentId - ID du document
   * @returns Observable du blob du fichier
   */
  previewDocument(demandeId: string, documentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${demandeId}/documents/${documentId}/preview`, {
      responseType: 'blob'
    });
  }

  /**
   * Ajoute un membre du conseil d'administration
   * Endpoint: POST /api/v1/mutuelle/demande-agrement/{demandeId}/membres-bureau
   * 
   * @param demandeId - ID de la demande
   * @param formData - FormData contenant nom, prenom, telephone, fonction, cassierFile
   * @returns Observable de la réponse
   */
  uploadMember(demandeId: string, formData: FormData): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/${demandeId}/membres-bureau`,
      formData
    );
  }

  /**
   * Récupère l'historique des demandes de la mutuelle connectée
   * Endpoint: GET /api/v1/mutuelles/demandes-agrement/historique
   * 
   * @returns Observable de la liste des demandes
   */
  getHistorique(): Observable<{ success: boolean; data: DemandeAgrement[]; message?: string }> {
    return this.http.get<{ success: boolean; data: DemandeAgrement[]; message?: string }>(
      `${this.apiUrl}/historique`
    );
  }
}
