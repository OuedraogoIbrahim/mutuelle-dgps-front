import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { 
  ActeMedical, 
  CreateActeMedicalRequest, 
  EligibiliteResponse, 
  VerifierEligibiliteRequest,
  PagedResponse,
  Convention,
  Mutuelle,
  ActeMedicalPayeParBeneficiaire,
  ActeMedicalPayeParBeneficiairePageResponse
} from '../models/acte-medical.models';

@Injectable({
  providedIn: 'root'
})
export class ActeMedicalService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private readonly baseUrl = `${this.config.apiUrl}/centre-sante/actes-medicaux`;

  /**
   * Vérifie l'éligibilité d'un bénéficiaire
   */
  verifierEligibilite(request: VerifierEligibiliteRequest): Observable<EligibiliteResponse> {
    return this.http.post<EligibiliteResponse>(
      `${this.baseUrl}/verifier-eligibilite`,
      request
    );
  }

  /**
   * Récupère la convention active pour un bénéficiaire
   */
  getConventionActive(beneficiaireId: string): Observable<Convention> {
    return this.http.get<Convention>(
      `${this.baseUrl}/convention/${beneficiaireId}`
    );
  }

  /**
   * Enregistre un nouvel acte médical
   */
  createActeMedical(request: CreateActeMedicalRequest): Observable<ActeMedical> {
    return this.http.post<ActeMedical>(
      `${this.baseUrl}`,
      request
    );
  }

  /**
   * Liste les actes médicaux d'un centre de santé
   */
  getActesMedicaux(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateActe',
    sortDir: string = 'desc',
    mutuelleId?: string,
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<PagedResponse<ActeMedical>> {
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

    return this.http.get<PagedResponse<ActeMedical>>(
      `${this.baseUrl}`,
      { params }
    );
  }

  /**
   * Récupère la liste des mutuelles avec conventions actives
   */
  getMutuelles(
    page: number = 0,
    size: number = 100
  ): Observable<PagedResponse<Mutuelle>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PagedResponse<Mutuelle>>(
      `${this.baseUrl}/mutuelles`,
      { params }
    );
  }

  /**
   * Récupère les détails d'un acte médical
   */
  getActeMedical(acteMedicalId: string): Observable<ActeMedical> {
    return this.http.get<ActeMedical>(`${this.baseUrl}/${acteMedicalId}`);
  }

  /**
   * Liste les actes médicaux payés intégralement par les bénéficiaires
   */
  getActesMedicauxPayesParBeneficiaires(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateActe',
    sortDir: string = 'desc',
    mutuelleId?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<ActeMedicalPayeParBeneficiairePageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (mutuelleId) {
      params = params.set('mutuelleId', mutuelleId);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }

    return this.http.get<ActeMedicalPayeParBeneficiairePageResponse>(
      `${this.baseUrl}/payees-par-beneficiaires`,
      { params }
    );
  }

  /**
   * Récupère les détails d'un acte médical payé par bénéficiaire
   */
  getActeMedicalPayeParBeneficiaire(acteMedicalId: string): Observable<ActeMedicalPayeParBeneficiaire> {
    return this.http.get<ActeMedicalPayeParBeneficiaire>(
      `${this.baseUrl}/payees-par-beneficiaires/${acteMedicalId}`
    );
  }
}
