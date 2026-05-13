import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {
  Mutuelle,
  MutuelleProfessionnelle,
  MutuelleCommunautaire,
  InitiativeMutualiste,
  CreateMutuelleProfessionnelleDto,
  CreateMutuelleCommunautaireDto,
  CreateInitiativeMutualisteDto,
  UpdateMutuelleProfessionnelleDto,
  UpdateMutuelleCommunautaireDto,
  UpdateInitiativeMutualisteDto,
  StatistiquesMutuelles,
} from '../../models/mutuelles/mutuelle.model';
import { MOCK_MUTUELLES, MOCK_MUTUELLES_PROFESSIONNELLES, MOCK_MUTUELLES_COMMUNAUTAIRES, MOCK_INITIATIVES_MUTUALISTES } from '../../mock-data/mutuelles/mutuelles.mock';

/**
 * Service de gestion des Mutuelles avec support des 3 types
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/mutuelles                          -> getAll()
 * - GET    /api/mutuelles/:id                      -> getById(id)
 * - GET    /api/mutuelles/type/professionnelle     -> getProfessionnelles()
 * - GET    /api/mutuelles/type/communautaire       -> getCommunautaires()
 * - GET    /api/mutuelles/type/initiative          -> getInitiativesMutualistes()
 * - POST   /api/mutuelles/professionnelle          -> createProfessionnelle(dto)
 * - POST   /api/mutuelles/communautaire            -> createCommunautaire(dto)
 * - POST   /api/mutuelles/initiative               -> createInitiative(dto)
 * - PUT    /api/mutuelles/:id                      -> update(id, dto)
 * - DELETE /api/mutuelles/:id                      -> delete(id)
 * - PATCH  /api/mutuelles/:id/statut               -> toggleStatut(id)
 * - GET    /api/mutuelles/statistics               -> getStatistiques()
 */
@Injectable({
  providedIn: 'root'
})
export class MutuelleService {
  private mutuellesSubject = new BehaviorSubject<Mutuelle[]>(MOCK_MUTUELLES);
  public mutuelles$ = this.mutuellesSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les mutuelles
   * TODO API: return this.http.get<Mutuelle[]>('/api/mutuelles');
   */
  getAll(): Observable<Mutuelle[]> {
    return this.mutuelles$;
  }

  /**
   * Récupère une mutuelle par son ID
   * TODO API: return this.http.get<Mutuelle>(`/api/mutuelles/${id}`);
   */
  getById(id: string): Observable<Mutuelle | undefined> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.find(m => m.id === id))
    );
  }

  /**
   * Récupère toutes les mutuelles professionnelles
   * TODO API: return this.http.get<MutuelleProfessionnelle[]>('/api/mutuelles/type/professionnelle');
   */
  getProfessionnelles(): Observable<MutuelleProfessionnelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.type === 'PROFESSIONNELLE') as MutuelleProfessionnelle[])
    );
  }

  /**
   * Récupère toutes les mutuelles communautaires
   * TODO API: return this.http.get<MutuelleCommunautaire[]>('/api/mutuelles/type/communautaire');
   */
  getCommunautaires(): Observable<MutuelleCommunautaire[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.type === 'COMMUNAUTAIRE') as MutuelleCommunautaire[])
    );
  }

  /**
   * Récupère toutes les initiatives mutualistes
   * TODO API: return this.http.get<InitiativeMutualiste[]>('/api/mutuelles/type/initiative');
   */
  getInitiativesMutualistes(): Observable<InitiativeMutualiste[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.type === 'INITIATIVE_MUTUALISTE') as InitiativeMutualiste[])
    );
  }

  /**
   * Récupère les mutuelles par statut
   * TODO API: return this.http.get<Mutuelle[]>(`/api/mutuelles?statut=${statut}`);
   */
  getByStatut(statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE'): Observable<Mutuelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.statut === statut))
    );
  }

  /**
   * Crée une mutuelle professionnelle
   * TODO API: return this.http.post<MutuelleProfessionnelle>('/api/mutuelles/professionnelle', dto);
   */
  createProfessionnelle(dto: CreateMutuelleProfessionnelleDto): Observable<MutuelleProfessionnelle> {
    const newMutuelle: MutuelleProfessionnelle = {
      ...dto,
      duree_observation_jours: dto.duree_observation_jours ?? 0,
      nombre_adherents_min: dto.nombre_adherents_min ?? 0,
      statut: dto.statut ?? 'ACTIVE',
      is_mutuelle_fille: dto.is_mutuelle_fille ?? false,
      is_agree: dto.is_agree ?? false,
      id: `mut-prof-${Date.now()}`,
      type: 'PROFESSIONNELLE',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const current = this.mutuellesSubject.value;
    this.mutuellesSubject.next([...current, newMutuelle]);
    return new BehaviorSubject(newMutuelle).asObservable();
  }

  /**
   * Crée une mutuelle communautaire
   * TODO API: return this.http.post<MutuelleCommunautaire>('/api/mutuelles/communautaire', dto);
   */
  createCommunautaire(dto: CreateMutuelleCommunautaireDto): Observable<MutuelleCommunautaire> {
    const newMutuelle: MutuelleCommunautaire = {
      ...dto,
      duree_observation_jours: dto.duree_observation_jours ?? 0,
      nombre_adherents_min: dto.nombre_adherents_min ?? 0,
      statut: dto.statut ?? 'ACTIVE',
      is_mutuelle_fille: dto.is_mutuelle_fille ?? false,
      is_agree: dto.is_agree ?? false,
      id: `mut-comm-${Date.now()}`,
      type: 'COMMUNAUTAIRE',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const current = this.mutuellesSubject.value;
    this.mutuellesSubject.next([...current, newMutuelle]);
    return new BehaviorSubject(newMutuelle).asObservable();
  }

  /**
   * Crée une initiative mutualiste
   * TODO API: return this.http.post<InitiativeMutualiste>('/api/mutuelles/initiative', dto);
   */
  createInitiative(dto: CreateInitiativeMutualisteDto): Observable<InitiativeMutualiste> {
    const newMutuelle: InitiativeMutualiste = {
      ...dto,
      duree_observation_jours: dto.duree_observation_jours ?? 0,
      nombre_adherents_min: dto.nombre_adherents_min ?? 0,
      statut: dto.statut ?? 'ACTIVE',
      is_mutuelle_fille: dto.is_mutuelle_fille ?? false,
      is_agree: dto.is_agree ?? false,
      id: `mut-init-${Date.now()}`,
      type: 'INITIATIVE_MUTUALISTE',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const current = this.mutuellesSubject.value;
    this.mutuellesSubject.next([...current, newMutuelle]);
    return new BehaviorSubject(newMutuelle).asObservable();
  }

  /**
   * Met à jour une mutuelle professionnelle
   * TODO API: return this.http.put<MutuelleProfessionnelle>(`/api/mutuelles/${id}`, dto);
   */
  updateProfessionnelle(id: string, dto: UpdateMutuelleProfessionnelleDto): Observable<MutuelleProfessionnelle> {
    const current = this.mutuellesSubject.value;
    const index = current.findIndex(m => m.id === id);

    if (index !== -1) {
      const updated = { ...current[index], ...dto, updated_at: new Date() } as MutuelleProfessionnelle;
      const newList = [...current];
      newList[index] = updated;
      this.mutuellesSubject.next(newList);
      return new BehaviorSubject(updated).asObservable();
    }

    throw new Error(`Mutuelle ${id} non trouvée`);
  }

  /**
   * Met à jour une mutuelle communautaire
   * TODO API: return this.http.put<MutuelleCommunautaire>(`/api/mutuelles/${id}`, dto);
   */
  updateCommunautaire(id: string, dto: UpdateMutuelleCommunautaireDto): Observable<MutuelleCommunautaire> {
    const current = this.mutuellesSubject.value;
    const index = current.findIndex(m => m.id === id);

    if (index !== -1) {
      const updated = { ...current[index], ...dto, updated_at: new Date() } as MutuelleCommunautaire;
      const newList = [...current];
      newList[index] = updated;
      this.mutuellesSubject.next(newList);
      return new BehaviorSubject(updated).asObservable();
    }

    throw new Error(`Mutuelle ${id} non trouvée`);
  }

  /**
   * Met à jour une initiative mutualiste
   * TODO API: return this.http.put<InitiativeMutualiste>(`/api/mutuelles/${id}`, dto);
   */
  updateInitiative(id: string, dto: UpdateInitiativeMutualisteDto): Observable<InitiativeMutualiste> {
    const current = this.mutuellesSubject.value;
    const index = current.findIndex(m => m.id === id);

    if (index !== -1) {
      const updated = { ...current[index], ...dto, updated_at: new Date() } as InitiativeMutualiste;
      const newList = [...current];
      newList[index] = updated;
      this.mutuellesSubject.next(newList);
      return new BehaviorSubject(updated).asObservable();
    }

    throw new Error(`Mutuelle ${id} non trouvée`);
  }

  /**
   * Supprime une mutuelle
   * TODO API: return this.http.delete<void>(`/api/mutuelles/${id}`);
   */
  delete(id: string): Observable<void> {
    const current = this.mutuellesSubject.value;
    this.mutuellesSubject.next(current.filter(m => m.id !== id));
    return new BehaviorSubject<void>(undefined).asObservable();
  }

  /**
   * Change le statut d'une mutuelle (ACTIVE <-> SUSPENDUE)
   * TODO API: return this.http.patch<Mutuelle>(`/api/mutuelles/${id}/statut`, {});
   */
  toggleStatut(id: string): Observable<Mutuelle> {
    const current = this.mutuellesSubject.value;
    const index = current.findIndex(m => m.id === id);

    if (index !== -1) {
      const mutuelle = current[index];
      const newStatut = mutuelle.statut === 'ACTIVE' ? 'SUSPENDUE' : 'ACTIVE';
      const updated = { ...mutuelle, statut: newStatut, updated_at: new Date() } as Mutuelle;
      const newList = [...current];
      newList[index] = updated;
      this.mutuellesSubject.next(newList);
      return new BehaviorSubject(updated).asObservable();
    }

    throw new Error(`Mutuelle ${id} non trouvée`);
  }

  /**
   * Récupère les statistiques des mutuelles
   * TODO API: return this.http.get<StatistiquesMutuelles>('/api/mutuelles/statistics');
   */
  getStatistiques(): Observable<StatistiquesMutuelles> {
    return this.mutuelles$.pipe(
      map(mutuelles => {
        const total = mutuelles.length;
        const professionnelle = mutuelles.filter(m => m.type === 'PROFESSIONNELLE').length;
        const communautaire = mutuelles.filter(m => m.type === 'COMMUNAUTAIRE').length;
        const initiative_mutualiste = mutuelles.filter(m => m.type === 'INITIATIVE_MUTUALISTE').length;
        const active = mutuelles.filter(m => m.statut === 'ACTIVE').length;
        const suspendue = mutuelles.filter(m => m.statut === 'SUSPENDUE').length;
        const dissoute = mutuelles.filter(m => m.statut === 'DISSOUTE').length;
        const en_etude = 0; // Pour futures mutuelles en étude
        const radiee = 0; // Pour futures mutuelles radiées
        
        // Statistiques d'agrément
        const agreees = mutuelles.filter(m => m.is_agree === true).length;
        const non_agreees = mutuelles.filter(m => !m.is_agree).length;
        const today = new Date();
        const en_attente = mutuelles.filter(m => {
          if (!m.is_agree) return true;
          if (m.date_expiration_agrement) {
            const expirationDate = new Date(m.date_expiration_agrement);
            return expirationDate < today;
          }
          return false;
        }).length;
        
        // Calcul du total des adhérents (simulation - à remplacer par vraie donnée)
        const total_adherents = mutuelles.reduce((sum, m) => sum + (m.nombre_adherents_min || 0), 0);
        const moyenne_adherents_par_mutuelle = total > 0 ? Math.round(total_adherents / total) : 0;
        
        // Simulation de la répartition par sexe (environ 52% femmes, 48% hommes)
        // TODO API: Calculer les vraies valeurs à partir des adhérents
        const total_femmes = Math.round(total_adherents * 0.52);
        const total_hommes = total_adherents - total_femmes;

        return {
          total,
          total_adherents,
          total_femmes,
          total_hommes,
          moyenne_adherents_par_mutuelle,
          par_type: {
            professionnelle,
            communautaire,
            initiative_mutualiste,
          },
          par_statut: {
            en_etude,
            active,
            suspendue,
            radiee,
            dissoute,
          },
          par_agrement: {
            agreees,
            non_agreees,
            en_attente,
          },
        };
      })
    );
  }

  /**
   * Recherche de mutuelles par nom, code ou sigle
   * TODO API: return this.http.get<Mutuelle[]>(`/api/mutuelles/search?q=${query}`);
   */
  search(query: string): Observable<Mutuelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => {
        const lowerQuery = query.toLowerCase();
        return mutuelles.filter(m =>
          m.nom.toLowerCase().includes(lowerQuery) ||
          m.code.toLowerCase().includes(lowerQuery) ||
          (m.sigle && m.sigle.toLowerCase().includes(lowerQuery))
        );
      })
    );
  }
}
