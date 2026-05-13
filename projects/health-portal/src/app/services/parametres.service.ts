import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { CentreSanteParametres, UpdateCentreSanteParametresDto } from '../models/centre-sante.models';

@Injectable({
    providedIn: 'root'
})
export class ParametresService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/centre/parametres`;

    getParametres(): Observable<CentreSanteParametres> {
        return this.http.get<CentreSanteParametres>(this.apiUrl);
    }

    updateParametres(data: UpdateCentreSanteParametresDto): Observable<CentreSanteParametres> {
        return this.http.put<CentreSanteParametres>(this.apiUrl, data);
    }
}
