import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { 
    ServiceStandard, 
    ServiceStandardPageResponse,
    CreateServiceStandardRequest,
    UpdateServiceStandardRequest 
} from '../models/service-standard.model';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class ServiceStandardService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);
    private readonly ENDPOINT = `${this.API_URL}/admin/services-standards`;

    /**
     * RÃ©cupÃ¨re la liste paginÃ©e des services standards
     */
    getServicesStandards(page: number = 0, size: number = 10): Observable<ServiceStandardPageResponse> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        return this.http.get<ServiceStandardPageResponse>(this.ENDPOINT, { params }).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re les dÃ©tails d'un service standard
     */
    getServiceStandard(id: string): Observable<ServiceStandard> {
        return this.http.get<ServiceStandard>(`${this.ENDPOINT}/${id}`).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * CrÃ©e un nouveau service standard
     */
    createServiceStandard(data: CreateServiceStandardRequest): Observable<ServiceStandard> {
        return this.http.post<ServiceStandard>(this.ENDPOINT, data).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * Met Ã  jour un service standard
     */
    updateServiceStandard(id: string, data: UpdateServiceStandardRequest): Observable<ServiceStandard> {
        return this.http.put<ServiceStandard>(`${this.ENDPOINT}/${id}`, data).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * Supprime un service standard
     */
    deleteServiceStandard(id: string): Observable<void> {
        return this.http.delete<void>(`${this.ENDPOINT}/${id}`).pipe(
            tap(() => console.log('ðŸ“¥ DELETE service-standard - Success (204)'))
        );
    }
}

