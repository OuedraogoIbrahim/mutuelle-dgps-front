import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { HealthCenterType } from '../models/health-center.models';

@Injectable({
    providedIn: 'root'
})
export class HealthCenterTypeService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/types-centres-sante`;

    getAllTypes(): Observable<HealthCenterType[]> {
        return this.http.get<HealthCenterType[]>(this.apiUrl);
    }
}
