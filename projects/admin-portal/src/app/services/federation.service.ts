import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Federation, CreateFederationDto, UpdateFederationDto, PagedResponse } from '../models/federation.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class FederationService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    getAllFederations(page: number = 0, size: number = 10, filters?: {code?: string, nom?: string}): Observable<PagedResponse<Federation>> {
        let params: any = { page: page.toString(), size: size.toString() };
        
        if (filters?.code) {
            params.code = filters.code;
        }
        if (filters?.nom) {
            params.nom = filters.nom;
        }
        
        return this.http.get<PagedResponse<Federation>>(`${this.API_URL}/federations`, { params }).pipe(
            tap(response => {
                console.log('ðŸ“Š Pagination:', {
                    totalElements: response.page.totalElements,
                    totalPages: response.page.totalPages,
                    size: response.page.size,
                    number: response.page.number
                });
            })
        );
    }

    getFederationById(id: string): Observable<Federation> {
        return this.http.get<Federation>(`${this.API_URL}/federations/${id}`);
    }

    createFederation(dto: CreateFederationDto): Observable<Federation> {
        return this.http.post<Federation>(`${this.API_URL}/federations`, dto);
    }

    updateFederation(id: string, dto: UpdateFederationDto): Observable<Federation> {
        return this.http.put<Federation>(`${this.API_URL}/federations/${id}`, dto);
    }

    deleteFederation(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/federations/${id}`);
    }

    toggleFederationStatus(id: string): Observable<Federation> {
        return this.http.put<Federation>(`${this.API_URL}/federations/${id}/statut`, {});
    }

    activateFederation(id: string): Observable<Federation> {
        return this.http.put<Federation>(`${this.API_URL}/federations/${id}/activer`, {});
    }

    suspendFederation(id: string): Observable<Federation> {
        return this.http.put<Federation>(`${this.API_URL}/federations/${id}/suspendre`, {});
    }
}

