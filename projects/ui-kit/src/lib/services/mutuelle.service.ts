import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    Mutuelle,
    CreateMutuelleRequest,
    UpdateMutuelleRequest
} from '../models/mutuelle.models';
import { Page } from '../models/user.models';

@Injectable({
    providedIn: 'root'
})
export class MutuelleService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/mutuelles`;

    getMutuelles(page: number = 0, size: number = 10, search?: string, unionId?: string): Observable<Page<Mutuelle>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }
        if (unionId) {
            params = params.set('unionId', unionId);
        }

        return this.http.get<Page<Mutuelle>>(this.apiUrl, { params });
    }

    getAllMutuelles(): Observable<Mutuelle[]> {
        return this.http.get<Mutuelle[]>(this.apiUrl);
    }

    getMutuellesByUnion(unionId: string): Observable<Mutuelle[]> {
        return this.http.get<Mutuelle[]>(`${this.apiUrl}/by-union/${unionId}`);
    }

    getMutuelle(id: string): Observable<Mutuelle> {
        return this.http.get<Mutuelle>(`${this.apiUrl}/${id}`);
    }

    createMutuelle(request: CreateMutuelleRequest): Observable<Mutuelle> {
        return this.http.post<Mutuelle>(this.apiUrl, request);
    }

    updateMutuelle(id: string, request: UpdateMutuelleRequest): Observable<Mutuelle> {
        return this.http.put<Mutuelle>(this.apiUrl, { ...request, id });
    }

    deleteMutuelle(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    configurePacks(id: string, packs: any[]): Observable<Mutuelle> {
        return this.http.put<Mutuelle>(`${this.apiUrl}/${id}/packs`, { packs });
    }
}
