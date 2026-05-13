import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Union, CreateUnionDto, UpdateUnionDto, Region, FederationSummary, PagedResponse } from '../models/union.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class UnionService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    getAllUnions(page: number = 0, size: number = 10, filters?: {intitule?: string, code?: string, statut?: string}): Observable<PagedResponse<Union>> {
        let params: any = { page: page.toString(), size: size.toString() };
        
        if (filters?.intitule) {
            params.intitule = filters.intitule;
        }
        if (filters?.code) {
            params.code = filters.code;
        }
        if (filters?.statut) {
            params.statut = filters.statut;
        }
        
        return this.http.get<PagedResponse<Union>>(`${this.API_URL}/unions`, { params }).pipe(
            tap(response => {
            })
        );
    }

    getUnionById(id: string): Observable<Union> {
        return this.http.get<Union>(`${this.API_URL}/unions/${id}`).pipe(
            tap(response => console.log('ðŸ“¥ GET /unions/' + id + ' - Response:', response))
        );
    }

    createUnion(dto: CreateUnionDto): Observable<Union> {
        return this.http.post<Union>(`${this.API_URL}/unions`, dto);
    }

    updateUnion(id: string, dto: UpdateUnionDto): Observable<Union> {
        return this.http.put<Union>(`${this.API_URL}/unions/${id}`, dto).pipe(
            tap(response => console.log('ðŸ“¥ PUT /unions/' + id + ' - Response:', response))
        );
    }

    deleteUnion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/unions/${id}`);
    }

    activerUnion(id: string): Observable<Union> {
        return this.http.put<Union>(`${this.API_URL}/unions/${id}/activer`, {});
    }

    desactiverUnion(id: string): Observable<Union> {
        return this.http.put<Union>(`${this.API_URL}/unions/${id}/desactiver`, {});
    }

    // RÃ©cupÃ©ration des rÃ©gions pour le dropdown
    getAllRegions(): Observable<Region[]> {
        return this.http.get<Region[]>(`${this.API_URL}/regions`);
    }

    // RÃ©cupÃ©ration des fÃ©dÃ©rations pour le dropdown
    getAllFederations(): Observable<FederationSummary[]> {
        return this.http.get<PagedResponse<FederationSummary>>(`${this.API_URL}/federations`).pipe(
            map(response => response.content)
        );
    }
}

