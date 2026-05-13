import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { Pack } from '../models/mutuelle.models';

// Mock packs data
const MOCK_PACKS: Pack[] = [
    {
        id: 'pack-001',
        nom: 'Pack Standard',
        description: 'Couverture de base avec consultations',
        estPackDeBase: true,
        cotisationParPersonne: 8000,
        actif: true,
        mutuelleId: 'mutuelle-001'
    },
    {
        id: 'pack-002',
        nom: 'Pack Premium',
        description: 'Couverture étendue avec hospitalisation',
        estPackDeBase: false,
        cotisationParPersonne: 15000,
        actif: true,
        mutuelleId: 'mutuelle-001'
    },
    {
        id: 'pack-003',
        nom: 'Pack Complet',
        description: 'Couverture complète tous services',
        estPackDeBase: false,
        cotisationParPersonne: 25000,
        actif: true,
        mutuelleId: 'mutuelle-001'
    }
];

@Injectable({
    providedIn: 'root'
})
export class PackService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/packs-soins`;

    getAllPacks(): Observable<Pack[]> {
        return this.http.get<Pack[]>(this.apiUrl);
    }

    getPacksByMutuelle(mutuelleId: string): Observable<Pack[]> {
        // Mock implementation - return all packs for this mutuelle
        const packs = MOCK_PACKS.filter(p => p.mutuelleId === mutuelleId);
        return of(packs.length > 0 ? packs : MOCK_PACKS);
    }

    createPack(pack: Pack): Observable<Pack> {
        return this.http.post<Pack>(this.apiUrl, pack);
    }

    updatePack(id: string, pack: Pack): Observable<Pack> {
        // Ensure ID is not in body if backend complains, but DTO usually handles it or ignores it. 
        // Backend PackController usages @RequestBody PackDTO and @PathVariable id.
        return this.http.put<Pack>(`${this.apiUrl}/${id}`, pack);
    }

    toggleStatus(id: string, actif: boolean): Observable<void> {
        return this.http.patch<void>(`${this.apiUrl}/${id}/statut`, {}, {
            params: { actif: actif.toString() }
        });
    }

    deletePack(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
