import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { API_CONFIG } from '@mutuelle/core';
import {
  BordereauInterMutuelle,
  CreateBordereauInterMutuelleRequest,
  BordereauInterMutuellePageResponse,
  Paiement,
  EnregistrerPaiementRequest,
  RejetBordereauRequest
} from '../models/bordereau-inter-mutuelle.models';

@Injectable({
  providedIn: 'root'
})
export class BordereauInterMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelle/actes-medicaux-inter/bordereaux`;
  }

  /**
   * Mappe les propriétés du serveur vers le modèle Angular
   * Convertit les accents incompatibles avec les templates Angular
   */
  private mapServerBordereau(serverBordereau: any): BordereauInterMutuelle {
    return {
      ...serverBordereau,
      // Map mutuelleDébictriceNom (avec accent) -> mutuelleDebictriceNom (sans accent)
      mutuelleDebictriceNom: serverBordereau['mutuelleDébictriceNom'] || serverBordereau.mutuelleDebictriceNom
    };
  }

  /**
   * Mappe une réponse paginée
   */
  private mapPageResponse(response: any): BordereauInterMutuellePageResponse {
    return {
      content: response.content?.map((b: any) => this.mapServerBordereau(b)) || [],
      page: response.page
    };
  }

  /**
   * Génère un nouveau bordereau inter-mutuelle
   */
  createBordereau(request: CreateBordereauInterMutuelleRequest): Observable<BordereauInterMutuelle> {

    return this.http.post<BordereauInterMutuelle>(this.baseUrl, request).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Liste les bordereaux PRESTATAIRE (créés par la mutuelle)
   */
  listBordereuxPrestataire(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateCreation',
    sortDir: string = 'desc',
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<BordereauInterMutuellePageResponse> {
    const prestataireUrl = `${this.baseUrl}/prestataire`;
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (statut) {
      params = params.set('statut', statut);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }


    return this.http.get<BordereauInterMutuellePageResponse>(prestataireUrl, { params }).pipe(
      tap(response => {
      }),
      map(response => this.mapPageResponse(response))
    );
  }

  /**
   * Liste les bordereaux BÉNÉFICIAIRE (reçus par la mutuelle)
   */
  listBordereuxBeneficiaire(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateCreation',
    sortDir: string = 'desc',
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<BordereauInterMutuellePageResponse> {
    const beneficiaireUrl = `${this.baseUrl}/beneficiaire`;
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (statut) {
      params = params.set('statut', statut);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }


    return this.http.get<BordereauInterMutuellePageResponse>(beneficiaireUrl, { params }).pipe(
      tap(response => {
      }),
      map(response => this.mapPageResponse(response))
    );
  }

  /**
   * Liste les bordereaux inter-mutuelles (ancienne méthode - garde pour compatibilité)
   * @deprecated Utiliser listBordereuxPrestataire() ou listBordereuxBeneficiaire()
   */
  listBordereaux(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateCreation',
    sortDir: string = 'desc',
    statut?: string,
    mutuelleDébitrice?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<BordereauInterMutuellePageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (statut) {
      params = params.set('statut', statut);
    }
    if (mutuelleDébitrice) {
      params = params.set('mutuelleDébitrice', mutuelleDébitrice);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }


    return this.http.get<BordereauInterMutuellePageResponse>(this.baseUrl, { params }).pipe(
      tap(response => {
      }),
      map(response => this.mapPageResponse(response))
    );
  }

  /**
   * Récupère les détails d'un bordereau
   */
  getBordereauById(bordereauId: string): Observable<BordereauInterMutuelle> {
    const url = `${this.baseUrl}/${bordereauId}`;
    

    return this.http.get<BordereauInterMutuelle>(url).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Soumet un bordereau (Prestataire)
   */
  submitBordereau(bordereauId: string): Observable<BordereauInterMutuelle> {
    const url = `${this.baseUrl}/${bordereauId}/soumettre`;


    return this.http.patch<BordereauInterMutuelle>(url, {}).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Approuve un bordereau (Bénéficiaire)
   */
  approveBordereau(bordereauId: string): Observable<BordereauInterMutuelle> {
    const url = `${this.baseUrl}/${bordereauId}/approuver`;


    return this.http.patch<BordereauInterMutuelle>(url, {}).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Rejette un bordereau (Bénéficiaire)
   */
  rejectBordereau(bordereauId: string, request: RejetBordereauRequest): Observable<BordereauInterMutuelle> {
    const url = `${this.baseUrl}/${bordereauId}/rejeter`;


    return this.http.patch<BordereauInterMutuelle>(url, request).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Enregistre un paiement pour un bordereau (Bénéficiaire)
   */
  recordPayment(bordereauId: string, request: EnregistrerPaiementRequest): Observable<BordereauInterMutuelle> {
    const url = `${this.baseUrl}/${bordereauId}/paiements`;


    return this.http.post<BordereauInterMutuelle>(url, request).pipe(
      tap(response => {
      }),
      map(response => this.mapServerBordereau(response))
    );
  }

  /**
   * Récupère l'historique des paiements d'un bordereau
   */
  getPaymentHistory(bordereauId: string): Observable<Paiement[]> {
    const url = `${this.baseUrl}/${bordereauId}/paiements`;


    return this.http.get<Paiement[]>(url).pipe(
      tap(response => {
      })
    );
  }
}
