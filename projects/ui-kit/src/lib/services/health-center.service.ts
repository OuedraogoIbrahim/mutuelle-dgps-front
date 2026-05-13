import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    HealthCenter,
    CreateHealthCenterRequest,
    UpdateHealthCenterRequest,
    HealthCenterType
} from '../models/health-center.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class HealthCenterService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/centres-sante`;

    getHealthCenters(page: number = 0, size: number = 10, search?: string): Observable<Page<HealthCenter>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get<Page<HealthCenter>>(this.apiUrl, { params });
    }

    getAllHealthCenters(): Observable<HealthCenter[]> {
        return this.http.get<HealthCenter[]>(this.apiUrl);
    }

    getHealthCentersByCommune(communeId: string): Observable<HealthCenter[]> {
        return this.http.get<HealthCenter[]>(`${this.apiUrl}/by-commune/${communeId}`);
    }

    getHealthCenter(id: string): Observable<HealthCenter> {
        return this.http.get<HealthCenter>(`${this.apiUrl}/${id}`);
    }

    createHealthCenter(request: CreateHealthCenterRequest): Observable<HealthCenter> {
        return this.http.post<HealthCenter>(this.apiUrl, request);
    }

    updateHealthCenter(id: string, request: UpdateHealthCenterRequest): Observable<HealthCenter> {
        return this.http.put<HealthCenter>(`${this.apiUrl}/${id}`, request);
    }

    deleteHealthCenter(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    toggleActive(id: string): Observable<HealthCenter> {
        return this.http.patch<HealthCenter>(`${this.apiUrl}/${id}/toggle-active`, {});
    }
}
