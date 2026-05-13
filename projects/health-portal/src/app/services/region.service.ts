import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { Region } from '../models/region.models';

@Injectable({
    providedIn: 'root'
})
export class RegionService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/regions`;

    getAllRegions(): Observable<Region[]> {
        return this.http.get<Region[]>(this.apiUrl);
    }
}
