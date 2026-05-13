import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export interface PublicStatistics {
  mutuellesCommunautairesAgreees: number;
  mutuellesCommunautairesNonAgreees: number;
  mutuellesProfessionnellesAgreees: number;
  mutuellesProfessionnellesNonAgreees: number;
  federationsAgreees: number;
  unionsAgreees: number;
  structuresAppui: number;
  centresSante: number;
  documentation: number;
}

@Injectable({
  providedIn: 'root'
})
export class PublicStatisticsService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get apiUrl(): string {
    return `${this.apiConfig.apiUrl.replace('/api/v1', '')}/api/public/statistics`;
  }

  /**
   * Récupère les statistiques publiques du portail
   */
  getStatistics(): Observable<PublicStatistics> {
    return this.http.get<PublicStatistics>(this.apiUrl);
  }
}
