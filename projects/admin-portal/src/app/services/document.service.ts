import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Document, UpdateDocumentDto, StatutDocument } from '../models/document.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class DocumentService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    /**
     * Upload d'un nouveau document
     */
    uploadDocument(titre: string, description: string | undefined, file: File): Observable<Document> {
        const formData = new FormData();
        formData.append('titre', titre);
        if (description) {
            formData.append('description', description);
        }
        formData.append('file', file);

        return this.http.post<Document>(`${this.API_URL}/documents`, formData).pipe(
            tap(response => console.log('ðŸ“¥ POST /documents - Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re tous les documents
     */
    getAllDocuments(): Observable<Document[]> {
        return this.http.get<Document[]>(`${this.API_URL}/documents`).pipe(
            tap(response => console.log('ðŸ“¥ GET /documents - Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re un document par ID
     */
    getDocumentById(id: string): Observable<Document> {
        return this.http.get<Document>(`${this.API_URL}/documents/${id}`).pipe(
            tap(response => console.log('ðŸ“¥ GET /documents/{id} - Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re les documents par statut
     */
    getDocumentsByStatut(statut: StatutDocument): Observable<Document[]> {
        return this.http.get<Document[]>(`${this.API_URL}/documents/statut/${statut}`).pipe(
            tap(response => console.log('ðŸ“¥ GET /documents/statut/{statut} - Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re les documents d'un utilisateur
     */
    getDocumentsByUser(userId: string): Observable<Document[]> {
        return this.http.get<Document[]>(`${this.API_URL}/documents/user/${userId}`).pipe(
            tap(response => console.log('ðŸ“¥ GET /documents/user/{userId} - Response:', response))
        );
    }

    /**
     * Recherche des documents par titre
     */
    searchDocuments(titre: string): Observable<Document[]> {
        const params = new HttpParams().set('titre', titre);
        return this.http.get<Document[]>(`${this.API_URL}/documents/search`, { params }).pipe(
            tap(response => console.log('ðŸ“¥ GET /documents/search - Response:', response))
        );
    }

    /**
     * Modifie un document (titre, description)
     */
    updateDocument(id: string, formData: FormData): Observable<Document> {
        return this.http.put<Document>(`${this.API_URL}/documents/${id}`, formData).pipe(
            tap(response => console.log('ðŸ“¥ PUT /documents/{id} - Response:', response))
        );
    }

    /**
     * Publie un document
     */
    publierDocument(id: string): Observable<Document> {
        return this.http.patch<Document>(`${this.API_URL}/documents/${id}/publier`, null).pipe(
            tap(response => console.log('ðŸ“¥ PATCH /documents/{id}/publier - Response:', response))
        );
    }

    /**
     * Archive un document
     */
    archiverDocument(id: string): Observable<Document> {
        return this.http.patch<Document>(`${this.API_URL}/documents/${id}/archiver`, null).pipe(
            tap(response => console.log('ðŸ“¥ PATCH /documents/{id}/archiver - Response:', response))
        );
    }

    /**
     * Remet un document en brouillon
     */
    mettreEnBrouillon(id: string): Observable<Document> {
        return this.http.patch<Document>(`${this.API_URL}/documents/${id}/brouillon`, null).pipe(
            tap(response => console.log('ðŸ“¥ PATCH /documents/{id}/brouillon - Response:', response))
        );
    }

    /**
     * Supprime un document
     */
    deleteDocument(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/documents/${id}`).pipe(
            tap(() => console.log('ðŸ“¥ DELETE /documents/{id} - Success (204)'))
        );
    }

    /**
     * TÃ©lÃ©charge un fichier
     */
    downloadFile(fileName: string): Observable<Blob> {
        return this.http.get(`${this.API_URL}/documents/download/${fileName}`, {
            responseType: 'blob'
        }).pipe(
            tap(() => console.log('ðŸ“¥ GET /documents/download/{fileName} - File downloaded'))
        );
    }

    /**
     * Helper pour dÃ©clencher le tÃ©lÃ©chargement dans le navigateur
     */
    triggerDownload(fileName: string, originalFileName: string): void {
        this.downloadFile(fileName).subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = originalFileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            },
            error: (err) => {
            }
        });
    }

    /**
     * Helper pour formater la taille du fichier
     */
    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}

