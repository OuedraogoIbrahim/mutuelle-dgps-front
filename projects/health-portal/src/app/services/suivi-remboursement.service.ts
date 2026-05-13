import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { SuiviRemboursementMutuelle } from '../models/suivi-remboursement.models';

@Injectable({
  providedIn: 'root'
})
export class SuiviRemboursementService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/centre-sante/suivi-remboursements`;

  /**
   * Récupère le suivi de remboursement pour toutes les mutuelles
   */
  getSuiviRemboursements(): Observable<SuiviRemboursementMutuelle[]> {
    return this.http.get<SuiviRemboursementMutuelle[]>(this.baseUrl);
  }

  /**
   * Récupère le suivi de remboursement pour une mutuelle spécifique
   */
  getSuiviRemboursementMutuelle(mutuelleId: string): Observable<SuiviRemboursementMutuelle> {
    return this.http.get<SuiviRemboursementMutuelle>(`${this.baseUrl}/${mutuelleId}`);
  }
}
