import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    ServiceMedical,
    CreateServiceMedicalRequest,
    UpdateServiceMedicalRequest
} from '../models/mutuelle.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class ServiceMedicalService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/types-soins`;

    getServicesMedicaux(page: number = 0, size: number = 10, search?: string): Observable<Page<ServiceMedical>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get<Page<ServiceMedical>>(this.apiUrl, { params });
    }

    getAllServicesMedicaux(): Observable<ServiceMedical[]> {
        return this.http.get<ServiceMedical[]>(this.apiUrl);
    }

    getServiceMedical(id: string): Observable<ServiceMedical> {
        return this.http.get<ServiceMedical>(`${this.apiUrl}/${id}`);
    }

    createServiceMedical(request: CreateServiceMedicalRequest): Observable<ServiceMedical> {
        return this.http.post<ServiceMedical>(this.apiUrl, request);
    }

    updateServiceMedical(id: string, request: UpdateServiceMedicalRequest): Observable<ServiceMedical> {
        return this.http.put<ServiceMedical>(`${this.apiUrl}/${id}`, request);
    }

    deleteServiceMedical(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
