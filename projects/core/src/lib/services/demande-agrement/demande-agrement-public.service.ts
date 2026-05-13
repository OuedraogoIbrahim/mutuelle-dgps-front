import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  DemandeAgrement,
  CreateDemandeAgrementRequest,
  DemandeAgrementApiResponse
} from '../../models/demande-agrement/demande-agrement.model';
import { API_CONFIG } from '../auth';

/**
 * Service pour la gestion des demandes d'agrément (portail public)
 * ⚠️ Aucune authentification requise
 */
@Injectable({
  providedIn: 'root'
})
export class DemandeAgrementPublicService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl.replace('/api/v1', '')}/api/public/demandes-agrement`;
  }

  /**
   * Soumet une demande d'agrément complète avec tous les documents en une seule requête
   * Endpoint: POST /api/public/demandes-agrement (multipart/form-data)
   * 
   * @param formData - FormData contenant les données de la demande et les 6 fichiers obligatoires
   * @returns Observable de la demande créée
   */
  soumettreDemandeComplete(formData: FormData): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(this.apiUrl, formData);
  }

  /**
   * Crée une demande d'agrément sans documents (optionnel - pour approche en 2 étapes)
   * Endpoint: POST /api/public/demandes-agrement (application/json)
   * 
   * @param request - Données de la demande
   * @returns Observable de la demande créée
   */
  creerDemande(request: CreateDemandeAgrementRequest): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(this.apiUrl, request);
  }

  /**
   * Upload un document pour une demande existante
   * Endpoint: POST /api/public/demandes-agrement/{demandeId}/documents/{typeDocument}
   * 
   * @param demandeId - ID de la demande
   * @param typeDocument - Type du document (DEMANDE_AGREMENT, PROCES_VERBAL_AG, etc.)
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
   * Récupère une demande par son code
   * Endpoint: GET /api/public/demandes-agrement/code/{code}
   * 
   * @param code - Code unique de la demande
   * @returns Observable de la demande
   */
  getDemandeByCode(code: string): Observable<DemandeAgrementApiResponse> {
    return this.http.get<DemandeAgrementApiResponse>(`${this.apiUrl}/code/${code}`);
  }

  /**
   * Récupère une demande par son ID
   * Endpoint: GET /api/public/demandes-agrement/{id}
   * 
   * @param id - ID de la demande
   * @returns Observable de la demande
   */
  getDemandeById(id: string): Observable<DemandeAgrementApiResponse> {
    return this.http.get<DemandeAgrementApiResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Télécharge un document
   * Endpoint: GET /api/public/demandes-agrement/documents/{documentId}/download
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
   * Crée une demande d'agrément pour une fédération
   * Endpoint: POST /api/public/demandes-agrement/federation
   * 
   * @param request - Données de la demande fédération
   * @returns Observable de la réponse
   */
  creerDemandeFederation(request: any): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/federation`,
      request
    );
  }

  /**
   * Crée une demande d'agrément pour une union
   * Endpoint: POST /api/public/demandes-agrement/union
   * 
   * @param request - Données de la demande union
   * @returns Observable de la réponse
   */
  creerDemandeUnion(request: any): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/union`,
      request
    );
  }

  /**
   * Upload un document pour une demande fédération
   * Endpoint: POST /api/public/demandes-agrement/federation/{demandeId}/documents/{typeDocument}
   * 
   * @param demandeId - ID de la demande
   * @param typeDocument - Type du document
   * @param file - Fichier à uploader
   * @returns Observable de la réponse
   */
  uploadDocumentFederation(demandeId: string, typeDocument: string, file: File): Observable<DemandeAgrementApiResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/federation/${demandeId}/documents/${typeDocument}`,
      formData
    );
  }

  /**
   * Upload un document pour une demande union
   * Endpoint: POST /api/public/demandes-agrement/union/{demandeId}/documents/{typeDocument}
   * 
   * @param demandeId - ID de la demande
   * @param typeDocument - Type du document
   * @param file - Fichier à uploader
   * @returns Observable de la réponse
   */
  uploadDocumentUnion(demandeId: string, typeDocument: string, file: File): Observable<DemandeAgrementApiResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/union/${demandeId}/documents/${typeDocument}`,
      formData
    );
  }

  /**
   * Ajoute un membre du conseil d'administration pour une mutuelle
   * Endpoint: POST /api/public/demandes-agrement/{demandeId}/membres-bureau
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
   * Ajoute un membre du conseil d'administration pour une fédération
   * Endpoint: POST /api/public/demandes-agrement/federation/{demandeId}/membres-bureau
   * 
   * @param demandeId - ID de la demande
   * @param formData - FormData contenant nom, prenom, telephone, fonction, cassierFile
   * @returns Observable de la réponse
   */
  uploadMemberFederation(demandeId: string, formData: FormData): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/federation/${demandeId}/membres-bureau`,
      formData
    );
  }

  /**
   * Ajoute un membre du conseil d'administration pour une union
   * Endpoint: POST /api/public/demandes-agrement/union/{demandeId}/membres-bureau
   * 
   * @param demandeId - ID de la demande
   * @param formData - FormData contenant nom, prenom, telephone, fonction, cassierFile
   * @returns Observable de la réponse
   */
  uploadMemberUnion(demandeId: string, formData: FormData): Observable<DemandeAgrementApiResponse> {
    return this.http.post<DemandeAgrementApiResponse>(
      `${this.apiUrl}/union/${demandeId}/membres-bureau`,
      formData
    );
  }
}
