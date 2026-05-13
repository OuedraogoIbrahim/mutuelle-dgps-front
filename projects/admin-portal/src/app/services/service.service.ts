import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
    Service, 
    CreateServiceDto, 
    UpdateServiceDto,
    PagedServicesResponse,
    DeleteServiceResponse 
} from '../models/service.models';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ServiceService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/services`;

    /**
     * Récupère les services (paginé)
     */
    getServices(page: number = 0, size: number = 10): Observable<PagedServicesResponse> {
        return this.http.get<PagedServicesResponse>(`${this.apiUrl}?page=${page}&size=${size}`);
    }

    /**
     * Récupère un service par son ID
     */
    getServiceById(id: string): Observable<Service> {
        return this.http.get<Service>(`${this.apiUrl}/${id}`);
    }

    /**
     * Crée un nouveau service
     */
    createService(data: CreateServiceDto): Observable<Service> {
        return this.http.post<Service>(this.apiUrl, data);
    }

    /**
     * Met à jour un service existant
     */
    updateService(id: string, data: UpdateServiceDto): Observable<Service> {
        return this.http.put<Service>(`${this.apiUrl}/${id}`, data);
    }

    /**
     * Active/Désactive un service (toggle statut)
     */
    toggleStatut(id: string): Observable<Service> {
        return this.http.put<Service>(`${this.apiUrl}/${id}/toggle-statut`, {});
    }

    /**
     * Supprime un service
     */
    deleteService(id: string): Observable<DeleteServiceResponse> {
        return this.http.delete<DeleteServiceResponse>(`${this.apiUrl}/${id}`);
    }
}
