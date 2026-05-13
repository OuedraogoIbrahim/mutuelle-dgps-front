import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export enum TypeCentreSante {
    CSPS = 'CSPS',
    CMA = 'CMA',
    CM = 'CM',
    CHU = 'CHU',
    CHR = 'CHR',
    CHD = 'CHD',
    CLINIQUE_PRIVEE = 'CLINIQUE_PRIVEE',
    CABINET_MEDICAL = 'CABINET_MEDICAL',
    PHARMACIE = 'PHARMACIE',
    LABORATOIRE = 'LABORATOIRE',
    AUTRE = 'AUTRE'
}

export enum StatutCentreSante {
    ACTIF = 'ACTIF',
    INACTIF = 'INACTIF',
    SUSPENDU = 'SUSPENDU',
    FERME = 'FERME'
}

export interface CentreSanteMutuelle {
    id: string;
    nom: string;
    code: string;
    type: TypeCentreSante;
    statut: StatutCentreSante;
    regionId?: string;
    regionNom?: string;
    localiteId?: string;
    localiteNom?: string;
    longitude?: number;
    latitude?: number;
    telephone?: string;
    email?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateCentreSanteDto {
    nom: string;
    code: string;
    type: TypeCentreSante;
}

export interface UpdateCentreSanteDto {
    nom: string;
    code: string;
    type: TypeCentreSante;
}

export interface PagedResponse<T> {
    content: T[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            sorted: boolean;
            unsorted: boolean;
            empty: boolean;
        };
        offset: number;
        paged: boolean;
        unpaged: boolean;
    };
    totalElements: number;
    totalPages: number;
    last: boolean;
    first: boolean;
    size: number;
    number: number;
    numberOfElements: number;
    empty: boolean;
}

export const TYPE_CENTRE_SANTE_LABELS: Record<TypeCentreSante, string> = {
    [TypeCentreSante.CSPS]: 'CSPS',
    [TypeCentreSante.CMA]: 'CMA',
    [TypeCentreSante.CM]: 'CM',
    [TypeCentreSante.CHU]: 'CHU',
    [TypeCentreSante.CHR]: 'CHR',
    [TypeCentreSante.CHD]: 'CHD',
    [TypeCentreSante.CLINIQUE_PRIVEE]: 'Clinique Privée',
    [TypeCentreSante.CABINET_MEDICAL]: 'Cabinet Médical',
    [TypeCentreSante.PHARMACIE]: 'Pharmacie',
    [TypeCentreSante.LABORATOIRE]: 'Laboratoire',
    [TypeCentreSante.AUTRE]: 'Autre'
};

export const STATUT_CENTRE_SANTE_LABELS: Record<StatutCentreSante, string> = {
    [StatutCentreSante.ACTIF]: 'Actif',
    [StatutCentreSante.INACTIF]: 'Inactif',
    [StatutCentreSante.SUSPENDU]: 'Suspendu',
    [StatutCentreSante.FERME]: 'Fermé'
};

@Injectable({
    providedIn: 'root'
})
export class CentreSanteService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/mutuelle/centres-sante`;

    getCentresSante(page: number = 0, size: number = 20, sort: string = 'nom,asc'): Observable<PagedResponse<CentreSanteMutuelle>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        return this.http.get<PagedResponse<CentreSanteMutuelle>>(this.apiUrl, { params });
    }

    getCentreSanteById(id: string): Observable<CentreSanteMutuelle> {
        return this.http.get<CentreSanteMutuelle>(`${this.apiUrl}/${id}`);
    }

    createCentreSante(data: CreateCentreSanteDto): Observable<CentreSanteMutuelle> {
        return this.http.post<CentreSanteMutuelle>(this.apiUrl, data);
    }

    updateCentreSante(id: string, data: UpdateCentreSanteDto): Observable<CentreSanteMutuelle> {
        return this.http.put<CentreSanteMutuelle>(`${this.apiUrl}/${id}`, data);
    }

    deleteCentreSante(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getCentresDisponibles(page: number = 0, size: number = 20, nom?: string, code?: string): Observable<PagedResponse<CentreSanteMutuelle>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (nom && nom.trim()) {
            params = params.set('nom', nom.trim());
        }

        if (code && code.trim()) {
            params = params.set('code', code.trim());
        }

        return this.http.get<PagedResponse<CentreSanteMutuelle>>(`${this.apiUrl}/disponibles`, { params });
    }

    associerCentres(centreIds: string[]): Observable<{ nombreCentresAssocies: number; nombreCentresDejaAssocies: number; centresDejaAssocies: string[]; message: string }> {
        return this.http.post<any>(`${this.apiUrl}/associer-multiple`, {
            centresSanteIds: centreIds
        });
    }
}
