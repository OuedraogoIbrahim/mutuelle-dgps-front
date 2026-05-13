import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { CentreSante, CreateCentreSanteDto, UpdateCentreSanteDto, TypeCentreSante, StatutCentreSante } from '../models/centre-sante.models';

export interface PagedResponse<T> {
    content: T[];
    page: {
        number: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class CentreSanteService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/centres-sante`;

    getCentresSante(
        page: number = 0,
        size: number = 20,
        sort: string = 'nom',
        type?: TypeCentreSante,
        statut?: StatutCentreSante,
        regionId?: string,
        nom?: string
    ): Observable<PagedResponse<CentreSante>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        if (type) params = params.set('type', type);
        if (statut) params = params.set('statut', statut);
        if (regionId) params = params.set('regionId', regionId);
        if (nom) params = params.set('nom', nom);

        return this.http.get<PagedResponse<CentreSante>>(this.apiUrl, { params });
    }

    getCentreSanteById(id: string): Observable<CentreSante> {
        return this.http.get<CentreSante>(`${this.apiUrl}/${id}`);
    }

    createCentreSante(data: CreateCentreSanteDto): Observable<CentreSante> {
        return this.http.post<CentreSante>(this.apiUrl, data);
    }

    updateCentreSante(id: string, data: UpdateCentreSanteDto): Observable<CentreSante> {
        return this.http.put<CentreSante>(`${this.apiUrl}/${id}`, data);
    }

    deleteCentreSante(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
