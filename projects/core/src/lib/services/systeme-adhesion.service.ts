import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
    SystemeAdhesion,
    CreateSystemeAdhesionRequest,
    UpdateSystemeAdhesionRequest,
    PagedSystemesAdhesionResponse
} from '../models/systeme-adhesion.model';
import { API_CONFIG } from './auth';

@Injectable({
    providedIn: 'root'
})
export class SystemeAdhesionService {
    private http = inject(HttpClient);
    private apiConfig = inject(API_CONFIG);
    private readonly API_URL = this.apiConfig.apiUrl;

    /**
     * Récupère la liste paginée des systèmes d'adhésion
     * Le mutuelleId est extrait du token JWT côté backend
     */
    getSystemesAdhesion(
        page: number = 0,
        size: number = 10,
        sort?: string,
        statut?: string
    ): Observable<PagedSystemesAdhesionResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (sort) {
            params = params.set('sort', sort);
        }

        if (statut) {
            params = params.set('statut', statut);
        }

        return this.http.get<PagedSystemesAdhesionResponse>(
            `${this.API_URL}/mutuelles/systemes-adhesion`,
            { params }
        ).pipe(
            tap(response => console.log('📥 GET /systemes-adhesion - Response:', response))
        );
    }

    /**
     * Récupère un système d'adhésion par son ID
     */
    getSystemeAdhesionById(id: string): Observable<SystemeAdhesion> {
        console.log('📤 GET /systemes-adhesion/' + id);
        return this.http.get<SystemeAdhesion>(
            `${this.API_URL}/mutuelles/systemes-adhesion/${id}`
        ).pipe(
            tap(response => console.log('📥 GET /systemes-adhesion/' + id + ' - Response:', response))
        );
    }

    /**
     * Crée un nouveau système d'adhésion
     */
    createSystemeAdhesion(
        dto: CreateSystemeAdhesionRequest
    ): Observable<SystemeAdhesion> {
        console.log('📤 POST /systemes-adhesion - Payload:', dto);
        return this.http.post<SystemeAdhesion>(
            `${this.API_URL}/mutuelles/systemes-adhesion`,
            dto
        ).pipe(
            tap(response => console.log('📥 POST /systemes-adhesion - Response:', response))
        );
    }

    /**
     * Met à jour un système d'adhésion existant
     */
    updateSystemeAdhesion(
        id: string,
        dto: UpdateSystemeAdhesionRequest
    ): Observable<SystemeAdhesion> {
        console.log('📤 PUT /systemes-adhesion/' + id + ' - Payload:', dto);
        return this.http.put<SystemeAdhesion>(
            `${this.API_URL}/mutuelles/systemes-adhesion/${id}`,
            dto
        ).pipe(
            tap(response => console.log('📥 PUT /systemes-adhesion/' + id + ' - Response:', response))
        );
    }

    /**
     * Désactive un système d'adhésion (suppression logique)
     */
    desactiverSystemeAdhesion(id: string): Observable<void> {
        console.log('📤 PUT /systemes-adhesion/' + id + '/desactivate');
        return this.http.put<void>(
            `${this.API_URL}/mutuelles/systemes-adhesion/${id}/desactivate`,
            {}
        ).pipe(
            tap(() => console.log('📥 PUT /systemes-adhesion/' + id + '/desactivate - Success'))
        );
    }

    /**
     * Active/Désactive un système d'adhésion via la mise à jour du statut
     */
    toggleStatut(id: string, statut: 'ACTIF' | 'INACTIF'): Observable<SystemeAdhesion> {
        return this.updateSystemeAdhesion(id, { statut });
    }
}
