import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { DashboardAdminResponse } from '../models/dashboard-admin.model';

@Injectable({
    providedIn: 'root'
})
export class DashboardAdminService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/admin/dashboard`;

    getDashboardData(annee?: number, mutuelleId?: string, centreSanteId?: string): Observable<DashboardAdminResponse> {
        let params = new HttpParams();
        if (annee) {
            params = params.set('annee', annee.toString());
        }
        if (mutuelleId) {
            params = params.set('mutuelleId', mutuelleId);
        }
        if (centreSanteId) {
            params = params.set('centreSanteId', centreSanteId);
        }

        return this.http.get<DashboardAdminResponse>(this.apiUrl, { params }).pipe(
            tap(response => {
            })
        );
    }
}

