import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../auth';

export interface DocumentPublicDTO {
  id: string;
  titre: string;
  description: string;
  nomFichierOriginal: string;
  typeFichier: string;
  tailleFichier: number;
  statut: string;
  dateCreation: string;
  dateModification: string;
}

export interface PagedDocumentsResponse {
  content: DocumentPublicDTO[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentPublicService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  
  /**
   * Détermine l'URL de base de l'API
   * Utilise la configuration injectée d'API_CONFIG
   */
  private get baseUrl(): string {
    return `${this.config.apiUrl.replace('/api/v1', '')}/api/public/documents`;
  }

  /**
   * Récupère la liste paginée des documents publiés
   * @param page Numéro de page (0-based)
   * @param size Nombre d'éléments par page
   * @param titre Filtre par titre (optionnel)
   * @param sort Champ de tri (ex: 'titre,asc' ou 'dateCreation,desc')
   */
  getDocuments(page: number = 0, size: number = 10, titre?: string, sort?: string): Observable<PagedDocumentsResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (titre) {
      params = params.set('titre', titre);
    }

    if (sort) {
      params = params.set('sort', sort);
    }

    return this.http.get<PagedDocumentsResponse>(this.baseUrl, { params });
  }

  /**
   * Retourne l'URL pour visualiser un document
   * @param documentId ID du document
   */
  getViewUrl(documentId: string): string {
    return `${this.baseUrl}/${documentId}/view`;
  }

  /**
   * Retourne l'URL pour télécharger un document
   * @param documentId ID du document
   */
  getDownloadUrl(documentId: string): string {
    return `${this.baseUrl}/${documentId}/download`;
  }

  /**
   * Télécharge un document en tant que blob
   * @param documentId ID du document
   */
  viewDocumentBlob(documentId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${documentId}/view`, { responseType: 'blob' });
  }

  /**
   * Télécharge un document
   * @param documentId ID du document
   */
  downloadDocument(documentId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${documentId}/download`, { responseType: 'blob' });
  }

  /**
   * Formate la taille du fichier en octets vers une unité lisible
   * @param bytes Taille en octets
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Octets';
    const k = 1024;
    const sizes = ['Octets', 'Ko', 'Mo', 'Go'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Détermine l'extension du fichier à partir du type MIME
   * @param typeFichier Type MIME
   */
  getFileExtension(typeFichier: string): string {
    const mimeMap: { [key: string]: string } = {
      'application/pdf': 'PDF',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
      'application/msword': 'DOC',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
      'application/vnd.ms-excel': 'XLS',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
      'image/jpeg': 'JPEG',
      'image/png': 'PNG',
      'image/gif': 'GIF',
      'text/plain': 'TXT'
    };

    return mimeMap[typeFichier] || 'Fichier';
  }
}
