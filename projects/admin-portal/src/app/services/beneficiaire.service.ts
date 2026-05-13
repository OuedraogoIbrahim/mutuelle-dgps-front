import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export type BeneficiaireType = 'ADHERENT' | 'PERSONNE_A_CHARGE';
export type BeneficiaireStatut = 'ACTIF' | 'INACTIF' | 'SUSPENDU';

export interface Beneficiaire {
  id: string;
  type: BeneficiaireType;
  matricule?: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: 'M' | 'F';
  telephone: string;
  email: string;
  adresse: string;
  dateAdhesion: string;
  statut: BeneficiaireStatut;
  statutCotisante?: string;
  lienParente?: string;
  adherentId?: string;
  adherentNom?: string;
  adherentPrenom?: string;
  mutuelleId: string;
  mutuelleNom: string;
  localiteNom: string;
  createdAt: string;
}

export interface BeneficiaireFilters {
  mutuelleId?: string;
  dateAdhesionDebut?: string;
  dateAdhesionFin?: string;
  nom?: string;
  prenom?: string;
  page?: number;
  size?: number;
}

export interface PagedBeneficiaires {
  content: Beneficiaire[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class BeneficiaireService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private baseUrl = `${this.config.apiUrl}/admin/beneficiaires`;

  getBeneficiaires(filters?: BeneficiaireFilters): Observable<PagedBeneficiaires> {
    let params = new HttpParams();

    if (filters) {
      if (filters.mutuelleId) params = params.set('mutuelleId', filters.mutuelleId);
      if (filters.dateAdhesionDebut) params = params.set('dateAdhesionDebut', filters.dateAdhesionDebut);
      if (filters.dateAdhesionFin) params = params.set('dateAdhesionFin', filters.dateAdhesionFin);
      if (filters.nom) params = params.set('nom', filters.nom);
      if (filters.prenom) params = params.set('prenom', filters.prenom);
      if (filters.page !== undefined) params = params.set('page', filters.page.toString());
      if (filters.size !== undefined) params = params.set('size', filters.size.toString());
    }

    return this.http.get<PagedBeneficiaires>(this.baseUrl, { params }).pipe(
      tap(response => {
      })
    );
  }

  getBeneficiaireById(id: string, type: BeneficiaireType): Observable<Beneficiaire> {
    const params = new HttpParams().set('type', type);
    return this.http.get<Beneficiaire>(`${this.baseUrl}/${id}`, { params }).pipe(
      tap(beneficiaire => {
      })
    );
  }
}

