import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { DemandeAgrement, DemandeAgrementPageResponse } from '../models/demande-agrement.models';

@Injectable({
    providedIn: 'root'
})
export class DemandeAgrementService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/cotems/demandes-agrement`;

    // Mutuelles Sociales
    getAll(page = 0, size = 10, sortBy = 'dateSoumission', sortDir = 'desc', nom?: string, statut?: string): Observable<DemandeAgrementPageResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sortBy', sortBy)
            .set('sortDir', sortDir);
        
        if (nom && nom.trim()) {
            params = params.set('nom', nom.trim());
        }
        
        if (statut && statut.trim()) {
            params = params.set('statut', statut.trim());
        }
        
        return this.http.get<DemandeAgrementPageResponse>(this.apiUrl, { params });
    }

    // Fédérations
    getAllFederations(page = 0, size = 10, sortBy = 'dateSoumission', sortDir = 'desc', nom?: string, statut?: string): Observable<DemandeAgrementPageResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sortBy', sortBy)
            .set('sortDir', sortDir);
        
        if (nom && nom.trim()) {
            params = params.set('nom', nom.trim());
        }
        
        if (statut && statut.trim()) {
            params = params.set('statut', statut.trim());
        }
        
        return this.http.get<DemandeAgrementPageResponse>(`${this.apiUrl}/federations`, { params });
    }

    // Unions
    getAllUnions(page = 0, size = 10, sortBy = 'dateSoumission', sortDir = 'desc', nom?: string, statut?: string): Observable<DemandeAgrementPageResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sortBy', sortBy)
            .set('sortDir', sortDir);
        
        if (nom && nom.trim()) {
            params = params.set('nom', nom.trim());
        }
        
        if (statut && statut.trim()) {
            params = params.set('statut', statut.trim());
        }
        
        return this.http.get<DemandeAgrementPageResponse>(`${this.apiUrl}/unions`, { params });
    }

    getByStatut(statut: string, page = 0, size = 10): Observable<DemandeAgrementPageResponse> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<DemandeAgrementPageResponse>(`${this.apiUrl}/statut/${statut}`, { params });
    }

    search(query: string, page = 0, size = 10): Observable<DemandeAgrementPageResponse> {
        const params = new HttpParams()
            .set('query', query)
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<DemandeAgrementPageResponse>(`${this.apiUrl}/search`, { params });
    }

    getById(id: string): Observable<{ success: boolean; data: DemandeAgrement }> {
        return this.http.get<{ success: boolean; data: DemandeAgrement }>(`${this.apiUrl}/${id}`);
    }

    getByIdFederation(id: string): Observable<{ success: boolean; data: DemandeAgrement }> {
        return this.http.get<{ success: boolean; data: DemandeAgrement }>(`${this.apiUrl}/federations/${id}`);
    }

    getByIdUnion(id: string): Observable<{ success: boolean; data: DemandeAgrement }> {
        return this.http.get<{ success: boolean; data: DemandeAgrement }>(`${this.apiUrl}/unions/${id}`);
    }

    getDashboard(): Observable<DashboardCotemsResponse> {
        return this.http.get<DashboardCotemsResponse>(`${this.config.apiUrl}/cotems/dashboard`);
    }

    approuver(id: string, commentaire?: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/approuver`, { commentaire });
    }

    rejeter(id: string, motifRejet: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/rejeter`, { motifRejet });
    }

    marquerDocumentsIncomplets(id: string, commentaire: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/documents-incomplets`, { commentaire });
    }

    downloadDocument(documentId: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/documents/${documentId}/download`, {
            responseType: 'blob'
        });
    }

    viewDocumentBlob(documentId: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/documents/${documentId}/view`, {
            responseType: 'blob'
        });
    }
}

export interface DashboardCotemsResponse {
    success: boolean;
    data: DashboardCotemsData;
}

export interface StatisticsType {
    nombreTotal: number;
    nombreEnAttente: number;
    nombreApprobation: number;
    nombreRejetees: number;
}

export interface DashboardCotemsData {
    mutuelles: StatisticsType;
    federations: StatisticsType;
    unions: StatisticsType;
    globales: StatisticsType;
}
