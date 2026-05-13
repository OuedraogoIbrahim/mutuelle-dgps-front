import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { PackSoin, CreatePackSoinDto, UpdatePackSoinDto } from '../../models/module-1/pack-soin.model';
import { MOCK_PACKS_SOINS } from '../../mock-data/module-1/packs-soins.mock';

/**
 * Service de gestion des Packs de Soins
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/packs-soins                    -> getAll()
 * - GET    /api/packs-soins/:id                -> getById(id)
 * - GET    /api/packs-soins/mutuelle/:id       -> getByMutuelle(mutuelleId)
 * - POST   /api/packs-soins                    -> create(dto)
 * - PUT    /api/packs-soins/:id                -> update(id, dto)
 * - DELETE /api/packs-soins/:id                -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class PackSoinService {
  private packsSubject = new BehaviorSubject<PackSoin[]>(MOCK_PACKS_SOINS);
  public packs$ = this.packsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les packs de soins
   * TODO API: return this.http.get<PackSoin[]>('/api/packs-soins');
   */
  getAll(): Observable<PackSoin[]> {
    return this.packs$;
  }

  /**
   * Récupère un pack de soins par son ID
   * TODO API: return this.http.get<PackSoin>(`/api/packs-soins/${id}`);
   */
  getById(id: string): Observable<PackSoin | undefined> {
    return this.packs$.pipe(
      map(packs => packs.find(p => p.id === id))
    );
  }

  /**
   * Récupère les packs d'une mutuelle
   * TODO API: return this.http.get<PackSoin[]>(`/api/packs-soins/mutuelle/${mutuelleId}`);
   */
  getByMutuelle(mutuelleId: string): Observable<PackSoin[]> {
    return this.packs$.pipe(
      map(packs => packs.filter(p => p.mutuelleId === mutuelleId))
    );
  }

  /**
   * Récupère les packs actifs uniquement
   * TODO API: return this.http.get<PackSoin[]>('/api/packs-soins/actifs');
   */
  getActifs(): Observable<PackSoin[]> {
    return this.packs$.pipe(
      map(packs => packs.filter(p => p.actif))
    );
  }

  /**
   * Récupère les packs cumulables
   * TODO API: return this.http.get<PackSoin[]>('/api/packs-soins/cumulables');
   */
  getCumulables(): Observable<PackSoin[]> {
    return this.packs$.pipe(
      map(packs => packs.filter(p => p.cumulable))
    );
  }

  /**
   * Crée un nouveau pack de soins
   * TODO API: return this.http.post<PackSoin>('/api/packs-soins', dto);
   */
  create(dto: CreatePackSoinDto): Observable<PackSoin> {
    const newPack: PackSoin = {
      id: `pack-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.packsSubject.value;
    this.packsSubject.next([...current, newPack]);

    return of(newPack);
  }

  /**
   * Met à jour un pack de soins existant
   * TODO API: return this.http.put<PackSoin>(`/api/packs-soins/${id}`, dto);
   */
  update(id: string, dto: UpdatePackSoinDto): Observable<PackSoin | undefined> {
    const current = this.packsSubject.value;
    const index = current.findIndex(p => p.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: PackSoin = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.packsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un pack de soins
   * TODO API: return this.http.delete<void>(`/api/packs-soins/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.packsSubject.value;
    const filtered = current.filter(p => p.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.packsSubject.next(filtered);
    return of(true);
  }

  /**
   * Active/désactive un pack de soins
   * TODO API: return this.http.patch<PackSoin>(`/api/packs-soins/${id}/toggle`, { actif });
   */
  toggleActif(id: string, actif: boolean): Observable<PackSoin | undefined> {
    return this.update(id, { actif });
  }

  /**
   * Recherche de packs par nom ou code
   * TODO API: return this.http.get<PackSoin[]>(`/api/packs-soins/search?q=${query}`);
   */
  search(query: string): Observable<PackSoin[]> {
    const lowerQuery = query.toLowerCase();
    return this.packs$.pipe(
      map(packs => packs.filter(p =>
        p.nom.toLowerCase().includes(lowerQuery) ||
        p.code.toLowerCase().includes(lowerQuery) ||
        p.description?.toLowerCase().includes(lowerQuery)
      ))
    );
  }
}
