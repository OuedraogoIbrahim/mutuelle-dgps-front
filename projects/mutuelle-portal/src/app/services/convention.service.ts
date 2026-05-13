import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { API_CONFIG } from '@mutuelle/core';

export interface CentreSanteConvention {
    id: string;
    nom: string;
    code: string;
    type: string;
}

export interface Convention {
    id: string;
    reference: string;
    dateDebut: string;
    tauxCouverture: number;
    delaiContractuel?: number;
    estActif: boolean;
    fichierConvention?: string;
    mutuelleId: string;
    mutuelleNom: string;
    centresSante: CentreSanteConvention[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateConventionDto {
    reference?: string;
    dateDebut: string;
    tauxCouverture: number;
    delaiContractuel?: number;
    centresSanteIds: string[];
}

export interface UpdateConventionDto {
    reference?: string;
    dateDebut: string;
    tauxCouverture: number;
    delaiContractuel?: number;
    centresSanteIds: string[];
}

export interface PagedResponse<T> {
    content: T[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            sorted: boolean;
            unsorted: boolean;
            empty: boolean;
        };
        offset: number;
        paged: boolean;
        unpaged: boolean;
    };
    totalElements: number;
    totalPages: number;
    last: boolean;
    first: boolean;
    size: number;
    number: number;
    numberOfElements: number;
    empty: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ConventionService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private baseUrl = `${this.config.apiUrl}/mutuelle/conventions`;

    getConventions(page: number = 0, size: number = 20, centreSanteId?: string, sort: string = 'dateDebut,DESC', reference?: string, dateDebut?: string, taux?: number): Observable<PagedResponse<Convention>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        if (centreSanteId) {
            params = params.set('centreSanteId', centreSanteId);
        }

        if (reference) {
            params = params.set('reference', reference);
        }

        if (dateDebut) {
            params = params.set('dateDebut', dateDebut);
        }

        if (taux !== undefined && taux !== null) {
            params = params.set('taux', taux.toString());
        }

        return this.http.get<PagedResponse<Convention>>(this.baseUrl, { params }).pipe(
            tap(response => {
            })
        );
    }

    getConventionById(id: string): Observable<Convention> {
        return this.http.get<Convention>(`${this.baseUrl}/${id}`);
    }

    createConvention(dto: CreateConventionDto, fichier?: File): Observable<Convention> {
        const formData = new FormData();
        
        const conventionBlob = new Blob([JSON.stringify(dto)], { type: 'application/json' });
        formData.append('convention', conventionBlob);

        if (fichier) {
            formData.append('fichier', fichier);
        }

        return this.http.post<Convention>(this.baseUrl, formData);
    }

    updateConvention(id: string, dto: UpdateConventionDto, fichier?: File): Observable<Convention> {
        const formData = new FormData();
        
        const conventionBlob = new Blob([JSON.stringify(dto)], { type: 'application/json' });
        formData.append('convention', conventionBlob);

        if (fichier) {
            formData.append('fichier', fichier);
        }

        return this.http.put<Convention>(`${this.baseUrl}/${id}`, formData);
    }

    deleteConvention(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    toggleActif(id: string): Observable<Convention> {
        return this.http.put<Convention>(`${this.baseUrl}/${id}/toggle-actif`, {});
    }

    downloadConventionFile(conventionId: string): Observable<Blob> {
        // Utilise l'endpoint sÃ©curisÃ© pour tÃ©lÃ©charger le fichier
        return this.http.get(`${this.baseUrl}/${conventionId}/fichier`, {
            responseType: 'blob'
        });
    }
}

