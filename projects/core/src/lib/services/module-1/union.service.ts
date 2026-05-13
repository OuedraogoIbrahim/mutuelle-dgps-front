import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Union, CreateUnionDto, UpdateUnionDto } from '../../models/module-1/union.model';
import { MOCK_UNIONS } from '../../mock-data/module-1/unions.mock';

/**
 * Service de gestion des Unions
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/unions                     -> getAll()
 * - GET    /api/unions/:id                 -> getById(id)
 * - GET    /api/unions/federation/:id      -> getByFederation(federationId)
 * - POST   /api/unions                     -> create(dto)
 * - PUT    /api/unions/:id                 -> update(id, dto)
 * - DELETE /api/unions/:id                 -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class UnionService {
  private unionsSubject = new BehaviorSubject<Union[]>(MOCK_UNIONS);
  public unions$ = this.unionsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les unions
   * TODO API: return this.http.get<Union[]>('/api/unions');
   */
  getAll(): Observable<Union[]> {
    return this.unions$;
  }

  /**
   * Récupère une union par son ID
   * TODO API: return this.http.get<Union>(`/api/unions/${id}`);
   */
  getById(id: string): Observable<Union | undefined> {
    return this.unions$.pipe(
      map(unions => unions.find(u => u.id === id))
    );
  }

  /**
   * Récupère les unions d'une fédération
   * TODO API: return this.http.get<Union[]>(`/api/unions/federation/${federationId}`);
   */
  getByFederation(federationId: string): Observable<Union[]> {
    return this.unions$.pipe(
      map(unions => unions.filter(u => u.federationId === federationId))
    );
  }

  /**
   * Récupère les unions par statut
   * TODO API: return this.http.get<Union[]>(`/api/unions?statut=${statut}`);
   */
  getByStatut(statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE'): Observable<Union[]> {
    return this.unions$.pipe(
      map(unions => unions.filter(u => u.statut === statut))
    );
  }

  /**
   * Crée une nouvelle union
   * TODO API: return this.http.post<Union>('/api/unions', dto);
   */
  create(dto: CreateUnionDto): Observable<Union> {
    const newUnion: Union = {
      id: `union-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.unionsSubject.value;
    this.unionsSubject.next([...current, newUnion]);

    return of(newUnion);
  }

  /**
   * Met à jour une union existante
   * TODO API: return this.http.put<Union>(`/api/unions/${id}`, dto);
   */
  update(id: string, dto: UpdateUnionDto): Observable<Union | undefined> {
    const current = this.unionsSubject.value;
    const index = current.findIndex(u => u.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: Union = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.unionsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une union
   * TODO API: return this.http.delete<void>(`/api/unions/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.unionsSubject.value;
    const filtered = current.filter(u => u.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.unionsSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche d'unions par nom ou code
   * TODO API: return this.http.get<Union[]>(`/api/unions/search?q=${query}`);
   */
  search(query: string): Observable<Union[]> {
    const lowerQuery = query.toLowerCase();
    return this.unions$.pipe(
      map(unions => unions.filter(u =>
        u.nom.toLowerCase().includes(lowerQuery) ||
        u.code.toLowerCase().includes(lowerQuery) ||
        u.sigle?.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Compte le nombre de mutuelles par union
   * TODO API: return this.http.get<{unionId: string, count: number}[]>('/api/unions/statistics/mutuelles-count');
   */
  getMutuellesCount(unionId: string): Observable<number> {
    // Cette méthode nécessitera le MutuelleService en réel
    // Pour l'instant, retourne 0
    return of(0);
  }
}
