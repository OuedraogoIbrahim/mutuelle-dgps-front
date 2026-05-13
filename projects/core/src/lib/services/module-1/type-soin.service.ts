import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { TypeSoin, CreateTypeSoinDto, UpdateTypeSoinDto } from '../../models/module-1/type-soin.model';
import { MOCK_TYPES_SOINS } from '../../mock-data/module-1/types-soins.mock';

/**
 * Service de gestion des Types de Soins
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/types-soins         -> getAll()
 * - GET    /api/types-soins/:id     -> getById(id)
 * - GET    /api/types-soins/actifs  -> getActifs()
 * - POST   /api/types-soins         -> create(dto)
 * - PUT    /api/types-soins/:id     -> update(id, dto)
 * - DELETE /api/types-soins/:id     -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class TypeSoinService {
  private typesSubject = new BehaviorSubject<TypeSoin[]>(MOCK_TYPES_SOINS);
  public types$ = this.typesSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les types de soins
   * TODO API: return this.http.get<TypeSoin[]>('/api/types-soins');
   */
  getAll(): Observable<TypeSoin[]> {
    return this.types$;
  }

  /**
   * Récupère un type de soin par son ID
   * TODO API: return this.http.get<TypeSoin>(`/api/types-soins/${id}`);
   */
  getById(id: string): Observable<TypeSoin | undefined> {
    return this.types$.pipe(
      map(types => types.find(t => t.id === id))
    );
  }

  /**
   * Récupère les types actifs uniquement
   * TODO API: return this.http.get<TypeSoin[]>('/api/types-soins/actifs');
   */
  getActifs(): Observable<TypeSoin[]> {
    return this.types$.pipe(
      map(types => types.filter(t => t.actif).sort((a, b) => (a.ordre || 0) - (b.ordre || 0)))
    );
  }

  /**
   * Crée un nouveau type de soin
   * TODO API: return this.http.post<TypeSoin>('/api/types-soins', dto);
   */
  create(dto: CreateTypeSoinDto): Observable<TypeSoin> {
    const newType: TypeSoin = {
      id: `type-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.typesSubject.value;
    this.typesSubject.next([...current, newType]);

    return of(newType);
  }

  /**
   * Met à jour un type de soin existant
   * TODO API: return this.http.put<TypeSoin>(`/api/types-soins/${id}`, dto);
   */
  update(id: string, dto: UpdateTypeSoinDto): Observable<TypeSoin | undefined> {
    const current = this.typesSubject.value;
    const index = current.findIndex(t => t.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: TypeSoin = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.typesSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un type de soin
   * TODO API: return this.http.delete<void>(`/api/types-soins/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.typesSubject.value;
    const filtered = current.filter(t => t.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.typesSubject.next(filtered);
    return of(true);
  }

  /**
   * Active/désactive un type de soin
   * TODO API: return this.http.patch<TypeSoin>(`/api/types-soins/${id}/toggle`, { actif });
   */
  toggleActif(id: string, actif: boolean): Observable<TypeSoin | undefined> {
    return this.update(id, { actif });
  }

  /**
   * Réordonne les types de soins
   * TODO API: return this.http.put<TypeSoin[]>('/api/types-soins/reorder', orderedIds);
   */
  reorder(orderedIds: string[]): Observable<TypeSoin[]> {
    const current = this.typesSubject.value;
    const reordered: TypeSoin[] = [];
    
    orderedIds.forEach((id, index) => {
      const type = current.find(t => t.id === id);
      if (type) {
        reordered.push({ ...type, ordre: index + 1, updatedAt: new Date() });
      }
    });

    this.typesSubject.next(reordered);
    return of(reordered);
  }
}
