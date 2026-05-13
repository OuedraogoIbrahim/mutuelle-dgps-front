import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { ProvinceDto } from '../models/geographic.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class ProvinceService {
    private http = inject(HttpClient);
    private apiConfig = inject(API_CONFIG);
    private baseUrl = this.apiConfig.apiUrl + '/provinces';

    getProvinces(): Observable<ProvinceDto[]> {
        return this.http.get<ProvinceDto[]>(this.baseUrl);
    }

    getProvinceById(id: string): Observable<ProvinceDto> {
        return this.http.get<ProvinceDto>(`${this.baseUrl}/${id}`);
    }

    createProvince(province: Partial<ProvinceDto>): Observable<ProvinceDto> {
        return this.http.post<ProvinceDto>(this.baseUrl, province);
    }

    updateProvince(id: string, province: Partial<ProvinceDto>): Observable<ProvinceDto> {
        return this.http.put<ProvinceDto>(`${this.baseUrl}/${id}`, province);
    }

    deleteProvince(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
}
