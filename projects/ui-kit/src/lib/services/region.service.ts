import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { RegionDto } from '../models/geographic.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class RegionService {
    private http = inject(HttpClient);
    private apiConfig = inject(API_CONFIG);
    private baseUrl = this.apiConfig.apiUrl + '/regions';

    getRegions(): Observable<RegionDto[]> {
        return this.http.get<RegionDto[]>(this.baseUrl);
    }

    getRegionById(id: string): Observable<RegionDto> {
        return this.http.get<RegionDto>(`${this.baseUrl}/${id}`);
    }

    createRegion(region: Partial<RegionDto>): Observable<RegionDto> {
        return this.http.post<RegionDto>(this.baseUrl, region);
    }

    updateRegion(id: string, region: Partial<RegionDto>): Observable<RegionDto> {
        return this.http.put<RegionDto>(`${this.baseUrl}/${id}`, region);
    }

    deleteRegion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    toggleStatus(id: string): Observable<RegionDto> {
        return this.http.patch<RegionDto>(`${this.baseUrl}/${id}/toggle-status`, {});
    }
}
