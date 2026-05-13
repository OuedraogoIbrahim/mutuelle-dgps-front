import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Cotisation, CreateCotisationDto, UpdateCotisationStatutDto } from '../../models/module-1/cotisation.model';
import { MOCK_COTISATIONS } from '../../mock-data/module-1/cotisations.mock';

/**
 * Service de gestion des Cotisations
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/cotisations                       -> getAll()
 * - GET    /api/cotisations/:id                   -> getById(id)
 * - GET    /api/cotisations/adhesion/:adhesionId  -> getByAdhesion(adhesionId)
 * - GET    /api/cotisations/statut/:statut        -> getByStatut(statut)
 * - GET    /api/cotisations/search                -> search(query)
 * - POST   /api/cotisations                       -> create(dto)
 * - PUT    /api/cotisations/:id/statut             -> updateStatut(id, dto)
 * - GET    /api/cotisations/adherent/:adherentId  -> getByAdherent(adherentId)
 */
@Injectable({
  providedIn: 'root'
})
export class CotisationService {
  private cotisationsSubject = new BehaviorSubject<Cotisation[]>(MOCK_COTISATIONS);
  public cotisations$ = this.cotisationsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les cotisations
   * TODO API: return this.http.get<Cotisation[]>('/api/cotisations');
   */
  getAll(): Observable<Cotisation[]> {
    return this.cotisations$;
  }

  /**
   * Récupère une cotisation par son ID
   * TODO API: return this.http.get<Cotisation>(`/api/cotisations/${id}`);
   */
  getById(id: string): Observable<Cotisation | undefined> {
    return this.cotisations$.pipe(
      map(cotisations => cotisations.find(c => c.id === id))
    );
  }

  /**
   * Récupère les cotisations d'une adhésion
   * TODO API: return this.http.get<Cotisation[]>(`/api/cotisations/adhesion/${adhesionId}`);
   */
  getByAdhesion(adhesionId: string): Observable<Cotisation[]> {
    return this.cotisations$.pipe(
      map(cotisations => cotisations.filter(c => c.adhesionId === adhesionId))
    );
  }

  /**
   * Récupère les cotisations par statut
   * TODO API: return this.http.get<Cotisation[]>(`/api/cotisations/statut/${statut}`);
   */
  getByStatut(statut: string): Observable<Cotisation[]> {
    return this.cotisations$.pipe(
      map(cotisations => cotisations.filter(c => c.statut === statut))
    );
  }

  /**
   * Crée une cotisation
   * TODO API: return this.http.post<Cotisation>('/api/cotisations', dto);
   */
  create(dto: CreateCotisationDto): Observable<Cotisation> {
    const dateDebut = new Date(dto.dateEcheance);
    dateDebut.setDate(1); // Premier du mois
    const dateFin = new Date(dto.dateEcheance);
    dateFin.setMonth(dateFin.getMonth() + 1);
    dateFin.setDate(0); // Dernier du mois
    
    const newCotisation: Cotisation = {
      id: `cot-${Date.now()}`,
      ...dto,
      dateDebut,
      dateFin,
      statut: 'DUE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const currentCotisations = this.cotisationsSubject.value;
    this.cotisationsSubject.next([...currentCotisations, newCotisation]);
    return of(newCotisation);
  }

  /**
   * Mise à jour du statut d'une cotisation
   * TODO API: return this.http.put<Cotisation>(`/api/cotisations/${id}/statut`, dto);
   */
  updateStatut(id: string, dto: UpdateCotisationStatutDto): Observable<Cotisation | undefined> {
    const currentCotisations = this.cotisationsSubject.value;
    const cotisation = currentCotisations.find(c => c.id === id);

    if (!cotisation) {
      return of(undefined);
    }

    const updatedCotisation: Cotisation = {
      ...cotisation,
      statut: dto.statut,
      montantPayé: dto.montantPayé,
      modePayement: dto.modePayement,
      datePayement: dto.datePayement,
      updatedAt: new Date(),
    };

    this.cotisationsSubject.next(
      currentCotisations.map(c => c.id === id ? updatedCotisation : c)
    );
    return of(updatedCotisation);
  }

  /**
   * Enregistre un paiement de cotisation
   */
  enregistrerPaiement(
    id: string,
    montantPayé: number,
    modePayement: 'ESPECE' | 'VIREMENT' | 'MOBILE_MONEY' | 'CHEQUE'
  ): Observable<Cotisation | undefined> {
    const currentCotisations = this.cotisationsSubject.value;
    const cotisation = currentCotisations.find(c => c.id === id);

    if (!cotisation) {
      return of(undefined);
    }

    const statut = montantPayé >= cotisation.montant ? 'PAYEE' : 'PAYEE_PARTIELLEMENT';
    const updatedCotisation: Cotisation = {
      ...cotisation,
      statut: statut as any,
      montantPayé: montantPayé,
      modePayement: modePayement,
      datePayement: new Date(),
      updatedAt: new Date(),
    };

    this.cotisationsSubject.next(
      currentCotisations.map(c => c.id === id ? updatedCotisation : c)
    );
    return of(updatedCotisation);
  }

  /**
   * Vérifier si un adhérent est à jour de ses cotisations
   */
  isAdherentAJourDeCotisations(adhesionId: string): Observable<boolean> {
    return this.getByAdhesion(adhesionId).pipe(
      map(cotisations => {
        // Un adhérent est à jour si toutes les cotisations de la période actuelle sont payées
        const today = new Date();
        const cotisationsActuelles = cotisations.filter(c => {
          return c.dateDebut <= today && today <= c.dateFin;
        });

        if (cotisationsActuelles.length === 0) {
          return true; // Pas de cotisation due
        }

        return cotisationsActuelles.every(c => c.statut === 'PAYEE');
      })
    );
  }

  /**
   * Obtenir les cotisations en retard
   */
  getCotisationsEnRetard(): Observable<Cotisation[]> {
    return this.cotisations$.pipe(
      map(cotisations => {
        const today = new Date();
        return cotisations.filter(c => {
          return c.dateEcheance < today && (c.statut === 'DUE' || c.statut === 'EN_RETARD');
        });
      })
    );
  }

  /**
   * Obtenir le récapitulatif des cotisations d'une adhésion
   */
  getRecapitulatif(adhesionId: string): Observable<{
    totalDu: number;
    totalPayé: number;
    totalEnRetard: number;
    cotisationsPendantes: number;
  }> {
    return this.getByAdhesion(adhesionId).pipe(
      map(cotisations => {
        const totalDu = cotisations.reduce((sum, c) => sum + c.montant, 0);
        const totalPayé = cotisations.reduce((sum, c) => sum + (c.montantPayé || 0), 0);
        const today = new Date();
        const totalEnRetard = cotisations
          .filter(c => c.dateEcheance < today && c.statut === 'EN_RETARD')
          .reduce((sum, c) => sum + c.montant, 0);
        const cotisationsPendantes = cotisations.filter(c => 
          c.statut === 'DUE' || c.statut === 'PAYEE_PARTIELLEMENT'
        ).length;

        return {
          totalDu,
          totalPayé,
          totalEnRetard,
          cotisationsPendantes,
        };
      })
    );
  }
}
