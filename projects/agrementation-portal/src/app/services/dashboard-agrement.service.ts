import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { DashboardAgrementResponse } from '../models/dashboard-agrement.models';

@Injectable({
    providedIn: 'root'
})
export class DashboardAgrementService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = this.config.apiUrl;

    getDashboardData(annee?: number): Observable<DashboardAgrementResponse> {
        const url = annee
            ? `${this.apiUrl}/admin/demandes-agrement/dashboard?annee=${annee}`
            : `${this.apiUrl}/admin/demandes-agrement/dashboard`;
        return this.http.get<DashboardAgrementResponse>(url);
    }
}
