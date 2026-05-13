import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Federation, CreateFederationDto, UpdateFederationDto } from '../../models/module-1/federation.model';
import { MOCK_FEDERATIONS } from '../../mock-data/module-1/federations.mock';

/**
 * Service de gestion des Fédérations
 * 
 * Architecture actuelle : BehaviorSubject avec données mock
 * 
 * TODO - Migration API :
 * 1. Injecter HttpClient
 * 2. Remplacer BehaviorSubject par des appels HTTP
 * 3. Implémenter la gestion d'erreurs
 * 4. Ajouter le loading state
 * 
 * Endpoints API futurs :
 * - GET    /api/federations           -> getAll()
 * - GET    /api/federations/:id       -> getById(id)
 * - POST   /api/federations           -> create(dto)
 * - PUT    /api/federations/:id       -> update(id, dto)
 * - DELETE /api/federations/:id       -> delete(id)
 * - GET    /api/federations/:id/unions -> getUnions(federationId)
 */
@Injectable({
  providedIn: 'root'
})
export class FederationService {
  private federationsSubject = new BehaviorSubject<Federation[]>(MOCK_FEDERATIONS);
  public federations$ = this.federationsSubject.asObservable();

  constructor() {
    // TODO API: Injecter HttpClient
    // constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les fédérations
   * 
   * @returns Observable<Federation[]>
   * 
   * TODO API:
   * return this.http.get<Federation[]>('/api/federations');
   */
  getAll(): Observable<Federation[]> {
    return this.federations$;
  }

  /**
   * Récupère une fédération par son ID
   * 
   * @param id - ID de la fédération
   * @returns Observable<Federation | undefined>
   * 
   * TODO API:
   * return this.http.get<Federation>(`/api/federations/${id}`);
   */
  getById(id: string): Observable<Federation | undefined> {
    return this.federations$.pipe(
      map(federations => federations.find(f => f.id === id))
    );
  }

  /**
   * Récupère les fédérations par statut
   * 
   * @param statut - Statut à filtrer
   * @returns Observable<Federation[]>
   * 
   * TODO API:
   * return this.http.get<Federation[]>(`/api/federations?statut=${statut}`);
   */
  getByStatut(statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE'): Observable<Federation[]> {
    return this.federations$.pipe(
      map(federations => federations.filter(f => f.statut === statut))
    );
  }

  /**
   * Crée une nouvelle fédération
   * 
   * @param dto - Données de création
   * @returns Observable<Federation>
   * 
   * TODO API:
   * return this.http.post<Federation>('/api/federations', dto);
   */
  create(dto: CreateFederationDto): Observable<Federation> {
    const newFederation: Federation = {
      id: `fed-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.federationsSubject.value;
    this.federationsSubject.next([...current, newFederation]);

    return of(newFederation);
  }

  /**
   * Met à jour une fédération existante
   * 
   * @param id - ID de la fédération
   * @param dto - Données de mise à jour
   * @returns Observable<Federation | undefined>
   * 
   * TODO API:
   * return this.http.put<Federation>(`/api/federations/${id}`, dto);
   */
  update(id: string, dto: UpdateFederationDto): Observable<Federation | undefined> {
    const current = this.federationsSubject.value;
    const index = current.findIndex(f => f.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: Federation = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.federationsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une fédération
   * 
   * @param id - ID de la fédération
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.delete<void>(`/api/federations/${id}`).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  delete(id: string): Observable<boolean> {
    const current = this.federationsSubject.value;
    const filtered = current.filter(f => f.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.federationsSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche de fédérations par nom ou code
   * 
   * @param query - Terme de recherche
   * @returns Observable<Federation[]>
   * 
   * TODO API:
   * return this.http.get<Federation[]>(`/api/federations/search?q=${query}`);
   */
  search(query: string): Observable<Federation[]> {
    const lowerQuery = query.toLowerCase();
    return this.federations$.pipe(
      map(federations => federations.filter(f =>
        f.nom.toLowerCase().includes(lowerQuery) ||
        f.code.toLowerCase().includes(lowerQuery) ||
        f.sigle?.toLowerCase().includes(lowerQuery)
      ))
    );
  }
}
