import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Region, Province, Commune } from '../../models/referentiels/geographie.model';
import type { Union } from '../../models/module-1/union.model';
import type { Federation } from '../../models/module-1/federation.model';
import { API_CONFIG } from '../auth';

export interface ReferentielResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  message?: string;
  error?: string;
}

/**
 * Service PUBLIC pour les référentiels géographiques
 * Consomme les endpoints /api/public/referentiels/*
 * Utilisé pour les formulaires publics (sans authentification)
 */
@Injectable({
  providedIn: 'root'
})
export class ReferentielPublicService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl.replace('/api/v1', '')}/api/public/referentiels`;
  }

  /**
   * Récupère toutes les régions
   * GET /api/public/referentiels/regions
   */
  getAllRegions(): Observable<ReferentielResponse<Region>> {
    return this.http.get<ReferentielResponse<Region>>(`${this.apiUrl}/regions`);
  }

  /**
   * Récupère toutes les provinces
   * GET /api/public/referentiels/provinces
   */
  getAllProvinces(): Observable<ReferentielResponse<Province>> {
    return this.http.get<ReferentielResponse<Province>>(`${this.apiUrl}/provinces`);
  }

  /**
   * Récupère toutes les communes
   * GET /api/public/referentiels/communes
   */
  getAllCommunes(): Observable<ReferentielResponse<Commune>> {
    return this.http.get<ReferentielResponse<Commune>>(`${this.apiUrl}/communes`);
  }
    /**
     * Récupère les provinces d'une région
     * GET /api/public/referentiels/provinces?regionId=xxx
     */
    getProvincesByRegion(regionId: string): Observable<ReferentielResponse<Province>> {
      return this.http.get<ReferentielResponse<Province>>(`${this.apiUrl}/provinces?regionId=${regionId}`);
    }

    /**
     * Récupère les communes d'une province
     * GET /api/public/referentiels/communes?provinceId=xxx
     */
    getCommunesByProvince(provinceId: string): Observable<ReferentielResponse<Commune>> {
      return this.http.get<ReferentielResponse<Commune>>(`${this.apiUrl}/communes?provinceId=${provinceId}`);
    }

    /**
     * Récupère toutes les unions
     * GET /api/public/referentiels/unions
     */
    getAllUnions(): Observable<ReferentielResponse<Union>> {
      return this.http.get<ReferentielResponse<Union>>(`${this.apiUrl}/unions`);
    }

    /**
     * Récupère toutes les fédérations
     * GET /api/public/referentiels/federations
     */
    getAllFederations(): Observable<ReferentielResponse<Federation>> {
      return this.http.get<ReferentielResponse<Federation>>(`${this.apiUrl}/federations`);
    }
}
