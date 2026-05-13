import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  DashboardStats,
  RepartitionGeographique,
  StatsFinancieres
} from '../../models/dashboard/dashboard.model';
import { API_CONFIG } from '../auth';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl}/dashboard`;
  }

  /**
   * Récupère les statistiques globales du dashboard
   * Endpoint: GET /api/v1/dashboard/stats
   * Authentification: JWT Token requis (ADMIN ou SUPER_ADMIN)
   */
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
  }

  /**
   * Récupère la répartition géographique des mutuelles et adhérents
   * Endpoint: GET /api/v1/dashboard/repartition-geographique
   * Authentification: JWT Token requis (ADMIN ou SUPER_ADMIN)
   */
  getRepartitionGeographique(): Observable<RepartitionGeographique> {
    return this.http.get<RepartitionGeographique>(`${this.apiUrl}/repartition-geographique`);
  }

  /**
   * Récupère les statistiques financières détaillées
   * Endpoint: GET /api/v1/dashboard/stats-financieres
   * Authentification: JWT Token requis (ADMIN ou SUPER_ADMIN)
   */
  getStatsFinancieres(): Observable<StatsFinancieres> {
    return this.http.get<StatsFinancieres>(`${this.apiUrl}/stats-financieres`);
  }
}
