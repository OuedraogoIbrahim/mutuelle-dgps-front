import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { 
  Bordereau,
  CreateBordereauRequest,
  CreateBordereauResponse,
  PagedResponse,
  Mutuelle
} from '../models/bordereau.models';

@Injectable({
  providedIn: 'root'
})
export class BordereauService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private readonly baseUrl = `${this.config.apiUrl}/centre-sante/bordereaux`;

  /**
   * Génère un nouveau bordereau
   */
  createBordereau(request: CreateBordereauRequest): Observable<CreateBordereauResponse> {
    return this.http.post<CreateBordereauResponse>(`${this.baseUrl}`, request);
  }

  /**
   * Liste les bordereaux avec filtres
   */
  getBordereaux(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'createdAt',
    sortDir: string = 'desc',
    mutuelleId?: string,
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<PagedResponse<Bordereau>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (mutuelleId) {
      params = params.set('mutuelleId', mutuelleId);
    }
    if (statut) {
      params = params.set('statut', statut);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }

    return this.http.get<PagedResponse<Bordereau>>(`${this.baseUrl}`, { params });
  }

  /**
   * Récupère les détails d'un bordereau
   */
  getBordereau(bordereauId: string): Observable<Bordereau> {
    return this.http.get<Bordereau>(`${this.baseUrl}/${bordereauId}`);
  }

  /**
   * Envoie un bordereau (change statut de BROUILLON à ENVOYE)
   */
  envoyerBordereau(bordereauId: string): Observable<Bordereau> {
    return this.http.patch<Bordereau>(`${this.baseUrl}/${bordereauId}/envoyer`, {});
  }

  /**
   * Récupère la liste des mutuelles (réutilise l'endpoint des actes médicaux)
   */
  getMutuelles(page: number = 0, size: number = 100): Observable<PagedResponse<Mutuelle>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PagedResponse<Mutuelle>>(
      `${this.config.apiUrl}/centre-sante/actes-medicaux/mutuelles`,
      { params }
    );
  }
}
