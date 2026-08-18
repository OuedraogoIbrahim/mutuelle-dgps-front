import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Province, CreateProvinceDto, UpdateProvinceDto } from '../models/province.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class ProvinceService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    getAllProvinces(): Observable<Province[]> {
        return this.http.get<Province[]>(`${this.API_URL}/provinces`);
    }

    getProvinceById(id: string): Observable<Province> {
        return this.http.get<Province>(`${this.API_URL}/provinces/${id}`);
    }

    createProvince(dto: CreateProvinceDto): Observable<Province> {
        return this.http.post<Province>(`${this.API_URL}/provinces`, dto);
    }

    updateProvince(id: string, dto: UpdateProvinceDto): Observable<Province> {
        return this.http.put<Province>(`${this.API_URL}/provinces/${id}`, dto);
    }

    deleteProvince(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/provinces/${id}`);
    }

    exportExcel(): Observable<Blob> {
        return this.http.get(`${this.API_URL}/provinces/export/excel`, {
            responseType: 'blob'
        });
    }

    importExcel(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<any>(`${this.API_URL}/provinces/import/excel`, formData);
    }
}
