import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Adherent, Adhesion, Beneficiaire, CreateAdherentDto, UpdateAdherentDto, CreateAdhesionDto, CreateBeneficiaryDto } from '../../models/module-1/adherent.model';
import { MOCK_ADHERENTS, MOCK_ADHESIONS, MOCK_BENEFICIAIRES } from '../../mock-data/module-1/adherents.mock';

/**
 * Service de gestion des Adhérents et Adhésions
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/adherents                        -> getAll()
 * - GET    /api/adherents/:id                    -> getById(id)
 * - POST   /api/adherents                        -> create(dto)
 * - PUT    /api/adherents/:id                    -> update(id, dto)
 * - DELETE /api/adherents/:id                    -> delete(id)
 * - GET    /api/adhesions/:id                    -> getAdhesionById(id)
 * - GET    /api/adhesions/adherent/:adherentId   -> getAdhesionsByAdherent(adherentId)
 * - POST   /api/adhesions                        -> createAdhesion(dto)
 * - PUT    /api/adhesions/:id                    -> updateAdhesion(id, dto)
 * - GET    /api/beneficiaires/adhesion/:adhesionId -> getBeneficiairesById(adhesionId)
 * - POST   /api/beneficiaires                    -> createBeneficiary(dto)
 */
@Injectable({
  providedIn: 'root'
})
export class AdherentService {
  private adherentsSubject = new BehaviorSubject<Adherent[]>(MOCK_ADHERENTS);
  public adherents$ = this.adherentsSubject.asObservable();

  private adhesionsSubject = new BehaviorSubject<Adhesion[]>(MOCK_ADHESIONS);
  public adhesions$ = this.adhesionsSubject.asObservable();

  private beneficiairesSubject = new BehaviorSubject<Beneficiaire[]>(MOCK_BENEFICIAIRES);
  public beneficiaires$ = this.beneficiairesSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  // ==================== ADHERENTS ====================

  /**
   * Récupère tous les adhérents
   * TODO API: return this.http.get<Adherent[]>('/api/adherents');
   */
  getAll(): Observable<Adherent[]> {
    return this.adherents$;
  }

  /**
   * Récupère un adhérent par son ID
   * TODO API: return this.http.get<Adherent>(`/api/adherents/${id}`);
   */
  getById(id: string): Observable<Adherent | undefined> {
    return this.adherents$.pipe(
      map(adherents => adherents.find(a => a.id === id))
    );
  }

  /**
   * Crée un nouvel adhérent
   * TODO API: return this.http.post<Adherent>('/api/adherents', dto);
   */
  create(dto: CreateAdherentDto): Observable<Adherent> {
    const newAdherent: Adherent = {
      id: `adh-${Date.now()}`,
      ...dto,
      statut: 'ACTIF',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const currentAdherents = this.adherentsSubject.value;
    this.adherentsSubject.next([...currentAdherents, newAdherent]);
    return of(newAdherent);
  }

  /**
   * Mise à jour d'un adhérent
   * TODO API: return this.http.put<Adherent>(`/api/adherents/${id}`, dto);
   */
  update(id: string, dto: UpdateAdherentDto): Observable<Adherent | undefined> {
    const currentAdherents = this.adherentsSubject.value;
    const adherent = currentAdherents.find(a => a.id === id);

    if (!adherent) {
      return of(undefined);
    }

    const updatedAdherent: Adherent = {
      ...adherent,
      ...dto,
      updatedAt: new Date(),
    };

    this.adherentsSubject.next(
      currentAdherents.map(a => a.id === id ? updatedAdherent : a)
    );
    return of(updatedAdherent);
  }

  /**
   * Suppression d'un adhérent
   * TODO API: return this.http.delete(`/api/adherents/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const currentAdherents = this.adherentsSubject.value;
    this.adherentsSubject.next(currentAdherents.filter(a => a.id !== id));
    return of(true);
  }

  // ==================== ADHESIONS ====================

  /**
   * Récupère une adhésion par son ID
   * TODO API: return this.http.get<Adhesion>(`/api/adhesions/${id}`);
   */
  getAdhesionById(id: string): Observable<Adhesion | undefined> {
    return this.adhesions$.pipe(
      map(adhesions => adhesions.find(ad => ad.id === id))
    );
  }

  /**
   * Récupère les adhésions d'un adhérent
   * TODO API: return this.http.get<Adhesion[]>(`/api/adhesions/adherent/${adherentId}`);
   */
  getAdhesionsByAdherent(adherentId: string): Observable<Adhesion[]> {
    return this.adhesions$.pipe(
      map(adhesions => adhesions.filter(ad => ad.adherentId === adherentId))
    );
  }

  /**
   * Récupère les adhésions d'une mutuelle
   */
  getAdhesionsByMutuelle(mutuelleId: string): Observable<Adhesion[]> {
    return this.adhesions$.pipe(
      map(adhesions => adhesions.filter(ad => ad.mutuelleId === mutuelleId))
    );
  }

  /**
   * Crée une adhésion
   * TODO API: return this.http.post<Adhesion>('/api/adhesions', dto);
   */
  createAdhesion(dto: CreateAdhesionDto): Observable<Adhesion> {
    const newAdhesion: Adhesion = {
      id: `adhs-${Date.now()}`,
      ...dto,
      dateAdhesion: new Date(),
      numeroAdhesion: `MUT${dto.mutuelleId.toUpperCase()}-${new Date().getFullYear()}-${Date.now()}`,
      statut: 'EN_ATTENTE',
      nombreBeneficiairesActuels: 1,
      nombreBeneficiairesMax: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const currentAdhesions = this.adhesionsSubject.value;
    this.adhesionsSubject.next([...currentAdhesions, newAdhesion]);
    return of(newAdhesion);
  }

  /**
   * Mise à jour du statut d'une adhésion
   */
  updateAdhesionStatut(id: string, statut: string, datePayement?: Date): Observable<Adhesion | undefined> {
    const currentAdhesions = this.adhesionsSubject.value;
    const adhesion = currentAdhesions.find(ad => ad.id === id);

    if (!adhesion) {
      return of(undefined);
    }

    const updatedAdhesion: Adhesion = {
      ...adhesion,
      statut: statut as any,
      datePayementFraisAdhesion: datePayement || adhesion.datePayementFraisAdhesion,
      updatedAt: new Date(),
    };

    this.adhesionsSubject.next(
      currentAdhesions.map(ad => ad.id === id ? updatedAdhesion : ad)
    );
    return of(updatedAdhesion);
  }

  // ==================== BENEFICIAIRES ====================

  /**
   * Récupère les bénéficiaires d'une adhésion
   * TODO API: return this.http.get<Beneficiaire[]>(`/api/beneficiaires/adhesion/${adhesionId}`);
   */
  getBeneficiairesBy(adhesionId: string): Observable<Beneficiaire[]> {
    return this.beneficiaires$.pipe(
      map(beneficiaires => beneficiaires.filter(b => b.adhesionId === adhesionId))
    );
  }

  /**
   * Crée un bénéficiaire
   * TODO API: return this.http.post<Beneficiaire>('/api/beneficiaires', dto);
   */
  createBeneficiary(dto: CreateBeneficiaryDto): Observable<Beneficiaire> {
    const newBeneficiaire: Beneficiaire = {
      id: `benef-${Date.now()}`,
      ...dto,
      statut: 'ACTIF',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const currentBeneficiaires = this.beneficiairesSubject.value;
    this.beneficiairesSubject.next([...currentBeneficiaires, newBeneficiaire]);

    // Mettre à jour le nombre de bénéficiaires de l'adhésion
    this.incrementerNombreBeneficiaires(dto.adhesionId);

    return of(newBeneficiaire);
  }

  /**
   * Incrémente le nombre de bénéficiaires d'une adhésion
   */
  private incrementerNombreBeneficiaires(adhesionId: string): void {
    const currentAdhesions = this.adhesionsSubject.value;
    const adhesion = currentAdhesions.find(ad => ad.id === adhesionId);

    if (adhesion) {
      adhesion.nombreBeneficiairesActuels = (adhesion.nombreBeneficiairesActuels || 0) + 1;
      this.adhesionsSubject.next([...currentAdhesions]);
    }
  }

  /**
   * Obtient tous les bénéficiaires
   */
  getAllBeneficiaires(): Observable<Beneficiaire[]> {
    return this.beneficiaires$;
  }

  /**
   * Obtient un bénéficiaire par son ID
   */
  getBeneficiairesById(id: string): Observable<Beneficiaire | undefined> {
    return this.beneficiaires$.pipe(
      map(beneficiaires => beneficiaires.find(b => b.id === id))
    );
  }

  /**
   * Mise à jour du statut d'un bénéficiaire
   */
  updateBeneficiairesStatut(id: string, statut: string, motifRadiation?: string): Observable<Beneficiaire | undefined> {
    const currentBeneficiaires = this.beneficiairesSubject.value;
    const beneficiaire = currentBeneficiaires.find(b => b.id === id);

    if (!beneficiaire) {
      return of(undefined);
    }

    const updatedBeneficiaire: Beneficiaire = {
      ...beneficiaire,
      statut: statut as any,
      motifRadiation: motifRadiation || beneficiaire.motifRadiation,
      updatedAt: new Date(),
    };

    this.beneficiairesSubject.next(
      currentBeneficiaires.map(b => b.id === id ? updatedBeneficiaire : b)
    );
    return of(updatedBeneficiaire);
  }
}
