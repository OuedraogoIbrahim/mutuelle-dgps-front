import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import {
  ActeMedical,
  ActeMedicalPageResponse,
  CreateActeMedicalRequest,
  EligibiliteResponse,
  VerifierEligibiliteRequest,
  CentreSante,
  CentreSantePageResponse,
  PartenaireCentre,
  CentreOption,
  ActeMedicalInterMutualite,
  ActeMedicalInterMutualitePageResponse,
  ActeMedicalPayeParBeneficiaire,
  ActeMedicalPayeParBeneficiairePageResponse
} from '../models/acte-medical.models';

@Injectable({
  providedIn: 'root'
})
export class ActeMedicalService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private readonly baseUrl = `${this.config.apiUrl}/mutuelle/actes-medicaux`;

  /**
   * Vérifie l'éligibilité d'un bénéficiaire pour un centre de santé
   */
  verifierEligibilite(centreSanteId: string, request: VerifierEligibiliteRequest): Observable<EligibiliteResponse> {
    const url = `${this.baseUrl}/centre-sante/${centreSanteId}/verifier-eligibilite`;
    
    if (request.mutuellePrestaireId) {
    } else {
    }
    
    return this.http.post<EligibiliteResponse>(url, request);
  }

  /**
   * Crée un nouvel acte médical pour un centre de santé
   */
  createActeMedical(centreSanteId: string, request: CreateActeMedicalRequest): Observable<ActeMedical> {
    const url = `${this.baseUrl}/centre-sante/${centreSanteId}`;
    
    if (request.mutuellePrestaireId) {
    } else {
    }
    
    return this.http.post<ActeMedical>(url, request);
  }

  /**
   * Liste les actes médicaux créés par la mutuelle
   */
  getActesMedicaux(
    page: number = 0,
    size: number = 20,
    sort: string = 'dateActe,desc',
    centreSanteId?: string,
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<ActeMedicalPageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (centreSanteId) {
      params = params.set('centreSanteId', centreSanteId);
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

    return this.http.get<ActeMedicalPageResponse>(
      `${this.baseUrl}`,
      { params }
    );
  }

  /**
   * Récupère un acte médical par son ID
   */
  getActeMedical(id: string): Observable<ActeMedical> {
    return this.http.get<ActeMedical>(`${this.baseUrl}/${id}`);
  }

  /**
   * Liste les centres de santé avec conventions actives
   */
  getCentresSanteAvecConventions(): Observable<CentreSante[]> {
    return this.http.get<CentreSantePageResponse>(`${this.baseUrl}/centres-sante`).pipe(
      map(response => response.content)
    );
  }

  /**
   * Récupère les centres des mutuelles partenaires via les conventions inter-mutuelles actives
   */
  getCentresPartenairesAvecConventions(): Observable<PartenaireCentre[]> {
    const conventionsUrl = `${this.config.apiUrl}/mutuelle/conventions-intermutuelle/partenaires`;
    return this.http.get<PartenaireCentre[]>(conventionsUrl);
  }

  /**
   * Combine et aplatit la liste des centres (propres + partenaires) pour un dropdown
   */
  getCommandesCentresCombines(centresOwnResponse: CentreSante[], centresPartenairesResponse: PartenaireCentre[]): CentreOption[] {
    const options: CentreOption[] = [];

    // Ajouter les centres propres
    centresOwnResponse.forEach(centre => {
      options.push({
        ...centre,
        mutuelle: 'Notre mutuelle',
        mutuelleId: '',
        uniqueId: `${centre.id}:propre`
      });
    });

    // Ajouter les centres des partenaires
    centresPartenairesResponse.forEach(partenaire => {
      partenaire.centres.forEach(centre => {
        options.push({
          ...centre,
          mutuelle: partenaire.mutuelleNom,
          mutuelleId: partenaire.mutuelleId,
          uniqueId: `${centre.id}:${partenaire.mutuelleId}`
        });
      });
    });

    return options;
  }

  /**
   * Récupère les actes inter-mutuels oÃ¹ la mutuelle est bénéficiaire
   */
  getActesInterMutuelleBeneficiaire(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateActe',
    sortDir: string = 'desc',
    mutuellePrestaireId?: string,
    centreSanteId?: string,
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<ActeMedicalInterMutualitePageResponse> {
    const url = `${this.baseUrl}/inter-mutuelle/beneficiaire`;
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (mutuellePrestaireId) {
      params = params.set('mutuellePrestaireId', mutuellePrestaireId);
    }
    if (centreSanteId) {
      params = params.set('centreSanteId', centreSanteId);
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

    return this.http.get<ActeMedicalInterMutualitePageResponse>(url, { params });
  }

  /**
   * Récupère les actes inter-mutuels oÃ¹ la mutuelle est prestataire
   */
  getActesInterMutuellePrestataire(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateActe',
    sortDir: string = 'desc',
    mutuelleBeneficiaireId?: string,
    centreSanteId?: string,
    statut?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<ActeMedicalInterMutualitePageResponse> {
    const url = `${this.baseUrl}/inter-mutuelle/prestataire`;
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (mutuelleBeneficiaireId) {
      params = params.set('mutuelleBeneficiaireId', mutuelleBeneficiaireId);
    }
    if (centreSanteId) {
      params = params.set('centreSanteId', centreSanteId);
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

    return this.http.get<ActeMedicalInterMutualitePageResponse>(url, { params });
  }

  /**
   * Récupère un acte inter-mutuel par son ID
   */
  getActeInterMutuelleDetail(id: string): Observable<ActeMedicalInterMutualite> {
    const url = `${this.baseUrl}/inter-mutuelle/${id}`;
    return this.http.get<ActeMedicalInterMutualite>(url);
  }

  /**
   * Liste les actes médicaux payés entièrement par les bénéficiaires
   */
  getActesMedicauxPayesParBeneficiaires(
    page: number = 0,
    size: number = 20,
    sortBy: string = 'dateActe',
    sortDir: string = 'desc',
    centreSanteId?: string,
    dateDebut?: string,
    dateFin?: string
  ): Observable<ActeMedicalPayeParBeneficiairePageResponse> {
    const url = `${this.baseUrl}/payees-par-beneficiaires`;
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    if (centreSanteId) {
      params = params.set('centreSanteId', centreSanteId);
    }
    if (dateDebut) {
      params = params.set('dateDebut', dateDebut);
    }
    if (dateFin) {
      params = params.set('dateFin', dateFin);
    }

    return this.http.get<ActeMedicalPayeParBeneficiairePageResponse>(url, { params });
  }

  /**
   * Récupère un acte payé par un bénéficiaire par son ID
   */
  getActeMedicalPayeParBeneficiaire(id: string): Observable<ActeMedicalPayeParBeneficiaire> {
    const url = `${this.baseUrl}/payees-par-beneficiaires/${id}`;
    return this.http.get<ActeMedicalPayeParBeneficiaire>(url);
  }

  /**
   * Marque un acte payé par bénéficiaire comme remboursé par la mutuelle
   */
  marquerActeCommeRembourse(id: string): Observable<ActeMedicalPayeParBeneficiaire> {
    const url = `${this.baseUrl}/payees-par-beneficiaires/${id}/rembourser`;
    return this.http.put<ActeMedicalPayeParBeneficiaire>(url, {});
  }
}

