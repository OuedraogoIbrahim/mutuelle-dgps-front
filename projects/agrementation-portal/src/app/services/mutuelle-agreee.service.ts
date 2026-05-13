import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MutuellesAgreeesResponse } from '../models/mutuelle-agreee.models';

@Injectable({
    providedIn: 'root'
})
export class MutuelleAgreeeService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/validateur-agrement`;

    /**
     * RÃ©cupÃ¨re la liste des mutuelles agrÃ©Ã©es
     */
    getMutuellesAgreees(
        page: number = 0,
        size: number = 10
    ): Observable<MutuellesAgreeesResponse> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        const url = `${this.apiUrl}/mutuelles-agreees`;

        return this.http.get<MutuellesAgreeesResponse>(url, { params });
    }
}

