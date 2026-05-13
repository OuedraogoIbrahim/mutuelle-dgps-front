import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { ConventionMutuelleCentre, CreateConventionDto, UpdateConventionDto } from '../../models/module-1/convention.model';
import { MOCK_CONVENTIONS } from '../../mock-data/module-1/conventions.mock';

/**
 * Service de gestion des Conventions Mutuelle-Centre de Santé
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/conventions                        -> getAll()
 * - GET    /api/conventions/:id                    -> getById(id)
 * - GET    /api/conventions/mutuelle/:id           -> getByMutuelle(mutuelleId)
 * - GET    /api/conventions/centre/:id             -> getByCentre(centreId)
 * - GET    /api/conventions/actives                -> getActives()
 * - POST   /api/conventions                        -> create(dto)
 * - PUT    /api/conventions/:id                    -> update(id, dto)
 * - DELETE /api/conventions/:id                    -> delete(id)
 * - PATCH  /api/conventions/:id/renouveler         -> renouveler(id)
 */
@Injectable({
  providedIn: 'root'
})
export class ConventionService {
  private conventionsSubject = new BehaviorSubject<ConventionMutuelleCentre[]>(MOCK_CONVENTIONS);
  public conventions$ = this.conventionsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les conventions
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>('/api/conventions');
   */
  getAll(): Observable<ConventionMutuelleCentre[]> {
    return this.conventions$;
  }

  /**
   * Récupère une convention par son ID
   * TODO API: return this.http.get<ConventionMutuelleCentre>(`/api/conventions/${id}`);
   */
  getById(id: string): Observable<ConventionMutuelleCentre | undefined> {
    return this.conventions$.pipe(
      map(conventions => conventions.find(c => c.id === id))
    );
  }

  /**
   * Récupère les conventions d'une mutuelle
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>(`/api/conventions/mutuelle/${mutuelleId}`);
   */
  getByMutuelle(mutuelleId: string): Observable<ConventionMutuelleCentre[]> {
    return this.conventions$.pipe(
      map(conventions => conventions.filter(c => c.mutuelleId === mutuelleId))
    );
  }

  /**
   * Récupère les conventions d'un centre de santé
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>(`/api/conventions/centre/${centreSanteId}`);
   */
  getByCentre(centreSanteId: string): Observable<ConventionMutuelleCentre[]> {
    return this.conventions$.pipe(
      map(conventions => conventions.filter(c => c.centreSanteId === centreSanteId))
    );
  }

  /**
   * Récupère les conventions actives (en cours de validité)
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>('/api/conventions/actives');
   */
  getActives(): Observable<ConventionMutuelleCentre[]> {
    const now = new Date();
    return this.conventions$.pipe(
      map(conventions => conventions.filter(c =>
        c.dateDebut <= now &&
        (!c.dateFin || c.dateFin >= now) &&
        c.statut === 'ACTIVE'
      ))
    );
  }

  /**
   * Récupère les conventions expirées
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>('/api/conventions/expirees');
   */
  getExpirees(): Observable<ConventionMutuelleCentre[]> {
    const now = new Date();
    return this.conventions$.pipe(
      map(conventions => conventions.filter(c =>
        c.dateFin && c.dateFin < now
      ))
    );
  }

  /**
   * Récupère les conventions à renouveler (expire dans moins de 30 jours)
   * TODO API: return this.http.get<ConventionMutuelleCentre[]>('/api/conventions/a-renouveler');
   */
  getARenouveler(): Observable<ConventionMutuelleCentre[]> {
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);

    return this.conventions$.pipe(
      map(conventions => conventions.filter(c =>
        c.dateFin &&
        c.dateFin >= now &&
        c.dateFin <= limit &&
        c.statut === 'ACTIVE'
      ))
    );
  }

  /**
   * Crée une nouvelle convention
   * TODO API: return this.http.post<ConventionMutuelleCentre>('/api/conventions', dto);
   */
  create(dto: CreateConventionDto): Observable<ConventionMutuelleCentre> {
    const newConvention: ConventionMutuelleCentre = {
      id: `conv-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.conventionsSubject.value;
    this.conventionsSubject.next([...current, newConvention]);

    return of(newConvention);
  }

  /**
   * Met à jour une convention existante
   * TODO API: return this.http.put<ConventionMutuelleCentre>(`/api/conventions/${id}`, dto);
   */
  update(id: string, dto: UpdateConventionDto): Observable<ConventionMutuelleCentre | undefined> {
    const current = this.conventionsSubject.value;
    const index = current.findIndex(c => c.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: ConventionMutuelleCentre = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.conventionsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une convention
   * TODO API: return this.http.delete<void>(`/api/conventions/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.conventionsSubject.value;
    const filtered = current.filter(c => c.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.conventionsSubject.next(filtered);
    return of(true);
  }

  /**
   * Active/désactive une convention
   * TODO API: return this.http.patch<ConventionMutuelleCentre>(`/api/conventions/${id}/toggle`, { statut });
   */
  toggleActif(id: string, actif: boolean): Observable<ConventionMutuelleCentre | undefined> {
    const statut: 'ACTIVE' | 'SUSPENDUE' = actif ? 'ACTIVE' : 'SUSPENDUE';
    return this.update(id, { statut });
  }

  /**
   * Renouvelle une convention (crée une nouvelle convention basée sur l'ancienne)
   * TODO API: return this.http.patch<ConventionMutuelleCentre>(`/api/conventions/${id}/renouveler`, { dateDebut, dateFin });
   */
  renouveler(id: string, dateDebut: Date, dateFin?: Date): Observable<ConventionMutuelleCentre | undefined> {
    return this.getById(id).pipe(
      map(ancien => {
        if (!ancien) return undefined;

        const nouveau: ConventionMutuelleCentre = {
          ...ancien,
          id: `conv-${Date.now()}`,
          dateDebut,
          dateFin,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const current = this.conventionsSubject.value;
        this.conventionsSubject.next([...current, nouveau]);

        return nouveau;
      })
    );
  }

  /**
   * Statistiques des conventions
   * TODO API: return this.http.get<any>('/api/conventions/statistics');
   */
  getStatistics(): Observable<{
    total: number;
    actives: number;
    expirees: number;
    aRenouveler: number;
  }> {
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);

    return this.conventions$.pipe(
      map(conventions => ({
        total: conventions.length,
        actives: conventions.filter(c =>
          c.dateDebut <= now &&
          (!c.dateFin || c.dateFin >= now) &&
          c.statut === 'ACTIVE'
        ).length,
        expirees: conventions.filter(c => c.dateFin && c.dateFin < now).length,
        aRenouveler: conventions.filter(c =>
          c.dateFin &&
          c.dateFin >= now &&
          c.dateFin <= limit &&
          c.statut === 'ACTIVE'
        ).length,
      }))
    );
  }
}
