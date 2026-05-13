import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { 
    Mutuelle, 
    CreateMutuelleDto, 
    UpdateMutuelleDto, 
    PagedResponse,
    Region,
    Province,
    Commune,
    Union
} from '../models/mutuelle.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class MutuelleService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    /**
     * RÃ©cupÃ¨re la liste paginÃ©e des mutuelles
     */
    getMutuelles(page: number = 0, size: number = 10, filters?: {regionId?: string, unionId?: string, estAgree?: boolean | string, structureId?: string, code?: string, nom?: string, type?: string}): Observable<PagedResponse<Mutuelle>> {
        let params: any = { page: page.toString(), size: size.toString() };
        
        if (filters?.regionId) {
            params.regionId = filters.regionId;
        }
        if (filters?.unionId) {
            params.unionId = filters.unionId;
        }
        if (filters?.estAgree !== undefined && filters?.estAgree !== '') {
            params.estAgree = filters.estAgree.toString();
        }
        if (filters?.structureId) {
            params.structureId = filters.structureId;
        }
        if (filters?.code) {
            params.code = filters.code;
        }
        if (filters?.nom) {
            params.nom = filters.nom;
        }
        if (filters?.type) {
            params.type = filters.type;
        }
        

        return this.http.get<any>(`${this.API_URL}/mutuelles`, { params }).pipe(
            tap(rawResponse => {
                if (rawResponse.data) {
                }
                if (rawResponse.stats) {
                }
            }),
            map(response => {
                // Le serveur enveloppe la rÃ©ponse dans une propriÃ©tÃ© 'data'
                const data = response.data || response;
                // Les stats sont au mÃªme niveau que 'data', pas Ã  l'intÃ©rieur
                const stats = response.stats;
                
                // Combiner data avec stats
                const result = {
                    ...data,
                    stats: stats
                } as any;
                
                return result as PagedResponse<Mutuelle>;
            }),
            tap(response => {
                if (response.content && response.content.length > 0) {
                }
            })
        );
    }

    /**
     * RÃ©cupÃ¨re toutes les mutuelles sans pagination
     */
    getAllMutuelles(): Observable<Mutuelle[]> {
        return this.http.get<Mutuelle[]>(`${this.API_URL}/mutuelles/all`).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * RÃ©cupÃ¨re une mutuelle par son ID
     */
    getMutuelleById(id: string): Observable<Mutuelle> {
        return this.http.get<Mutuelle>(`${this.API_URL}/mutuelles/${id}`).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * CrÃ©e une nouvelle mutuelle
     */
    createMutuelle(dto: CreateMutuelleDto): Observable<Mutuelle> {
        return this.http.post<Mutuelle>(`${this.API_URL}/mutuelles`, dto).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * Met Ã  jour une mutuelle existante
     */
    updateMutuelle(id: string, dto: UpdateMutuelleDto): Observable<Mutuelle> {
        return this.http.put<Mutuelle>(`${this.API_URL}/mutuelles/${id}`, dto).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    /**
     * Bascule le statut d'une mutuelle (ACTIVE <-> INACTIVE)
     */
    toggleStatut(id: string): Observable<Mutuelle> {
        return this.http.put<Mutuelle>(`${this.API_URL}/mutuelles/${id}/toggle-statut`, {}).pipe(
            tap(response => console.log('Response:', response))
        );
    }

    // ========== RÃ©cupÃ©ration des donnÃ©es pour les dropdowns ==========

    /**
     * RÃ©cupÃ¨re toutes les rÃ©gions
     */
    getAllRegions(): Observable<Region[]> {
        return this.http.get<Region[]>(`${this.API_URL}/regions`);
    }

    /**
     * RÃ©cupÃ¨re toutes les provinces
     */
    getAllProvinces(): Observable<Province[]> {
        return this.http.get<Province[]>(`${this.API_URL}/provinces`);
    }

    /**
     * RÃ©cupÃ¨re toutes les communes
     */
    getAllCommunes(): Observable<Commune[]> {
        const params = new HttpParams().set('page', '0').set('size', '1000');
        return this.http.get<PagedResponse<Commune>>(`${this.API_URL}/communes`, { params }).pipe(
            map(response => response.content || [])
        );
    }

    /**
     * RÃ©cupÃ¨re toutes les unions
     */
    getAllUnions(): Observable<Union[]> {
        const params = new HttpParams().set('page', '0').set('size', '1000');
        return this.http.get<PagedResponse<Union>>(`${this.API_URL}/unions`, { params }).pipe(
            map(response => response.content || [])
        );
    }
}

