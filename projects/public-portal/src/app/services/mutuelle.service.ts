import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Mutuelle {
    id: string;
    code: string;
    nom: string;
    abbreviation: string;
    mail: string;
    adresse: string;
    telephone: string;
    siteWeb?: string;
    type: string;
    categorie: string;
    montantCotisation: number;
    dureeObservationMois: number;
    statut: string;
    estAgreee: boolean;
    regionNom: string;
    provinceName: string;
    communeName: string;
}

export interface Pack {
    id: string;
    libelle: string;
    description?: string;
    prix?: number;
    statut?: string;
    createdAt?: string;
    deletedAt?: string;
}

export interface MutuelleDetail extends Mutuelle {
    totalAdherents: number;
    totalPersonnesACharge: number;
    totalBeneficiaires: number;
    totalBeneficiairesAJour: number;
    totalPacks: number;
    totalCentresSante: number;
    packs: Pack[];
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    count?: number;
    role?: string;
}

@Injectable({
    providedIn: 'root'
})
export class MutuelleService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/organisations`;

    /**
     * RÃ©cupÃ©rer la liste des mutuelles de l'organisation connectÃ©e avec filtres optionnels
     */
    getMutuelles(filters?: { nom?: string; abbreviation?: string }): Observable<ApiResponse<Mutuelle[]>> {
        const token = localStorage.getItem('public_auth_token');
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        });

        // Construire les paramÃ¨tres query
        let params = '';
        if (filters) {
            const queryParts: string[] = [];
            if (filters.nom && filters.nom.trim()) {
                queryParts.push(`nom=${encodeURIComponent(filters.nom.trim())}`);
            }
            if (filters.abbreviation && filters.abbreviation.trim()) {
                queryParts.push(`abbreviation=${encodeURIComponent(filters.abbreviation.trim())}`);
            }
            if (queryParts.length > 0) {
                params = '?' + queryParts.join('&');
            }
        }

        return this.http.get<ApiResponse<Mutuelle[]>>(
            `${this.apiUrl}/mutuelles${params}`,
            { headers }
        ).pipe(
            tap((response) => {
                if (response.data) {
                }
            })
        );
    }

    /**
     * RÃ©cupÃ©rer les dÃ©tails d'une mutuelle avec statistiques
     */
    getMutuelleDetail(id: string): Observable<ApiResponse<MutuelleDetail>> {
        const token = localStorage.getItem('public_auth_token');
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        });

        return this.http.get<ApiResponse<MutuelleDetail>>(
            `${this.apiUrl}/mutuelles/${id}`,
            { headers }
        ).pipe(
            tap((response) => {
                if (response.data) {
                }
            })
        );
    }
}

