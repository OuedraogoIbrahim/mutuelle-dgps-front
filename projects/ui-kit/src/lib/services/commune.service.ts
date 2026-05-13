import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { CommuneDto } from '../models/geographic.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class CommuneService {
    private http = inject(HttpClient);
    private apiConfig = inject(API_CONFIG);
    private baseUrl = this.apiConfig.apiUrl + '/communes';

    getCommunes(): Observable<CommuneDto[]> {
        return this.http.get<CommuneDto[]>(this.baseUrl);
    }

    getCommuneById(id: string): Observable<CommuneDto> {
        return this.http.get<CommuneDto>(`${this.baseUrl}/${id}`);
    }

    createCommune(commune: Partial<CommuneDto>): Observable<CommuneDto> {
        return this.http.post<CommuneDto>(this.baseUrl, commune);
    }

    updateCommune(id: string, commune: Partial<CommuneDto>): Observable<CommuneDto> {
        return this.http.put<CommuneDto>(`${this.baseUrl}/${id}`, commune);
    }

    deleteCommune(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
}
