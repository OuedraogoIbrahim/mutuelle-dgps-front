import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { API_CONFIG } from '@mutuelle/core';
import { ConventionsResponse, Convention } from '../models/convention.models';

@Injectable({
  providedIn: 'root'
})
export class ConventionService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  
  private get apiUrl(): string {
    return `${this.config.apiUrl}/centre-sante/conventions`;
  }

  /**
   * RÃ©cupÃ¨re la liste des conventions du centre de santÃ©
   */
  getConventions(
    statut: string = 'ACTIVE',
    reference?: string,
    mutuelleId?: string,
    page: number = 0,
    size: number = 10
  ): Observable<ConventionsResponse> {
    let params = new HttpParams()
      .set('statut', statut)
      .set('page', page.toString())
      .set('size', size.toString());

    if (reference) {
      params = params.set('reference', reference);
    }

    if (mutuelleId) {
      params = params.set('mutuelleId', mutuelleId);
    }

    return this.http.get<ConventionsResponse>(this.apiUrl, { params }).pipe(
      tap(response => {
      })
    );
  }

  /**
   * TÃ©lÃ©charge le document PDF d'une convention
   */
  downloadDocument(conventionId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${conventionId}/document`, {
      responseType: 'blob'
    });
  }

  /**
   * Bascule le statut d'une convention (actif/inactif)
   */
  toggleActif(id: string): Observable<Convention> {
    return this.http.put<Convention>(`${this.apiUrl}/${id}/toggle-actif`, {});
  }
}

