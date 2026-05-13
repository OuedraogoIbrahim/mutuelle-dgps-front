import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    Federation,
    CreateFederationRequest,
    UpdateFederationRequest
} from '../models/federation.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class FederationService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/federations`;

    getFederations(page: number = 0, size: number = 10, search?: string): Observable<Page<Federation>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get<Page<Federation>>(this.apiUrl, { params });
    }

    getAllFederations(): Observable<Federation[]> {
        return this.http.get<Federation[]>(this.apiUrl);
    }

    getFederation(id: string): Observable<Federation> {
        return this.http.get<Federation>(`${this.apiUrl}/${id}`);
    }

    createFederation(request: CreateFederationRequest): Observable<Federation> {
        return this.http.post<Federation>(this.apiUrl, request);
    }

    updateFederation(id: string, request: UpdateFederationRequest): Observable<Federation> {
        return this.http.put<Federation>(`${this.apiUrl}/${id}`, request);
    }

    deleteFederation(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    toggleActive(id: string): Observable<Federation> {
        return this.http.patch<Federation>(`${this.apiUrl}/${id}/toggle-active`, {});
    }
}
