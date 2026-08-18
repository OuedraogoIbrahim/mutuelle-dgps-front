import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Region, CreateRegionDto, UpdateRegionDto } from '../models/region.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class RegionService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    getAllRegions(): Observable<Region[]> {
        return this.http.get<Region[]>(`${this.API_URL}/regions`);
    }

    getRegionById(id: string): Observable<Region> {
        return this.http.get<Region>(`${this.API_URL}/regions/${id}`);
    }

    createRegion(dto: CreateRegionDto): Observable<Region> {
        return this.http.post<Region>(`${this.API_URL}/regions`, dto);
    }

    updateRegion(id: string, dto: UpdateRegionDto): Observable<Region> {
        return this.http.put<Region>(`${this.API_URL}/regions/${id}`, dto);
    }

    deleteRegion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/regions/${id}`);
    }

    exportExcel(): Observable<Blob> {
        return this.http.get(`${this.API_URL}/regions/export/excel`, {
            responseType: 'blob'
        });
    }

    importExcel(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<any>(`${this.API_URL}/regions/import/excel`, formData);
    }
}
