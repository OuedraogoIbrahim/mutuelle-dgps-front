import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    Union,
    CreateUnionRequest,
    UpdateUnionRequest
} from '../models/federation.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class UnionService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/unions`;

    getUnions(page: number = 0, size: number = 10, search?: string, federationId?: string): Observable<Page<Union>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }
        if (federationId) {
            params = params.set('federationId', federationId);
        }

        return this.http.get<Page<Union>>(this.apiUrl, { params });
    }

    getAllUnions(): Observable<Union[]> {
        return this.http.get<Union[]>(this.apiUrl);
    }

    getUnionsByFederation(federationId: string): Observable<Union[]> {
        return this.http.get<Union[]>(`${this.apiUrl}/by-federation/${federationId}`);
    }

    getUnion(id: string): Observable<Union> {
        return this.http.get<Union>(`${this.apiUrl}/${id}`);
    }

    createUnion(request: CreateUnionRequest): Observable<Union> {
        return this.http.post<Union>(this.apiUrl, request);
    }

    updateUnion(id: string, request: UpdateUnionRequest): Observable<Union> {
        return this.http.put<Union>(`${this.apiUrl}/${id}`, request);
    }

    deleteUnion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    toggleActive(id: string): Observable<Union> {
        return this.http.patch<Union>(`${this.apiUrl}/${id}/toggle-active`, {});
    }
}
