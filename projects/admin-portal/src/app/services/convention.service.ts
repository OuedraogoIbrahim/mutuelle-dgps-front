import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    Convention,
    ConventionPageResponse,
    ConventionSearchParams,
} from '../models/convention.models';

@Injectable({
    providedIn: 'root',
})
export class ConventionService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/admin/conventions`;

    /**
     * RÃ©cupÃ¨re la liste paginÃ©e des conventions avec filtres
     */
    getConventions(params: ConventionSearchParams = {}): Observable<ConventionPageResponse> {
        let httpParams = new HttpParams();

        if (params.page !== undefined) {
            httpParams = httpParams.set('page', params.page.toString());
        }
        if (params.size !== undefined) {
            httpParams = httpParams.set('size', params.size.toString());
        }
        if (params.sortBy) {
            httpParams = httpParams.set('sortBy', params.sortBy);
        }
        if (params.sortDir) {
            httpParams = httpParams.set('sortDir', params.sortDir);
        }
        if (params.mutuelleId) {
            httpParams = httpParams.set('mutuelleId', params.mutuelleId);
        }
        if (params.centreSanteId) {
            httpParams = httpParams.set('centreSanteId', params.centreSanteId);
        }
        if (params.dateDebut) {
            httpParams = httpParams.set('dateDebut', params.dateDebut);
        }

        return this.http.get<ConventionPageResponse>(this.apiUrl, { params: httpParams });
    }

    /**
     * RÃ©cupÃ¨re les dÃ©tails d'une convention
     */
    getConventionById(id: string): Observable<Convention> {
        return this.http.get<Convention>(`${this.apiUrl}/${id}`);
    }

    /**
     * TÃ©lÃ©charge le document d'une convention
     */
    downloadDocument(id: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/document`, {
            responseType: 'blob',
        });
    }

    /**
     * TÃ©lÃ©charge le document et lance le tÃ©lÃ©chargement
     */
    downloadConventionDocument(id: string, filename: string): void {
        this.downloadDocument(id).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = filename || `convention_${id}.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            },
            error: (error) => {
                throw error;
            },
        });
    }
}

