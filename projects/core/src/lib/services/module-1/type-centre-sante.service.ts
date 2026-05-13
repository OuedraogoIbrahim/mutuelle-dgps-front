import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { TypeCentreSante, CreateTypeCentreSanteDto, UpdateTypeCentreSanteDto } from '../../models/module-1/type-centre-sante.model';
import { MOCK_TYPES_CENTRES_SANTE } from '../../mock-data/module-1/types-centres-sante.mock';

/**
 * Service de gestion des Types de Centres de Santé
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/types-centres-sante           -> getAll()
 * - GET    /api/types-centres-sante/:id       -> getById(id)
 * - GET    /api/types-centres-sante/niveau/:n -> getByNiveau(niveau)
 * - POST   /api/types-centres-sante           -> create(dto)
 * - PUT    /api/types-centres-sante/:id       -> update(id, dto)
 * - DELETE /api/types-centres-sante/:id       -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class TypeCentreSanteService {
  private typesSubject = new BehaviorSubject<TypeCentreSante[]>(MOCK_TYPES_CENTRES_SANTE);
  public types$ = this.typesSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les types de centres de santé
   * TODO API: return this.http.get<TypeCentreSante[]>('/api/types-centres-sante');
   */
  getAll(): Observable<TypeCentreSante[]> {
    return this.types$;
  }

  /**
   * Récupère un type de centre par son ID
   * TODO API: return this.http.get<TypeCentreSante>(`/api/types-centres-sante/${id}`);
   */
  getById(id: string): Observable<TypeCentreSante | undefined> {
    return this.types$.pipe(
      map(types => types.find(t => t.id === id))
    );
  }

  /**
   * Récupère les types par niveau de pyramide sanitaire
   * TODO API: return this.http.get<TypeCentreSante[]>(`/api/types-centres-sante/niveau/${niveau}`);
   */
  getByNiveau(niveau: 'PRIMAIRE' | 'SECONDAIRE' | 'TERTIAIRE'): Observable<TypeCentreSante[]> {
    return this.types$.pipe(
      map(types => types.filter(t => t.niveau === niveau))
    );
  }

  /**
   * Récupère les types actifs uniquement
   * TODO API: return this.http.get<TypeCentreSante[]>('/api/types-centres-sante/actifs');
   */
  getActifs(): Observable<TypeCentreSante[]> {
    return this.types$.pipe(
      map(types => types.filter(t => t.actif))
    );
  }

  /**
   * Crée un nouveau type de centre
   * TODO API: return this.http.post<TypeCentreSante>('/api/types-centres-sante', dto);
   */
  create(dto: CreateTypeCentreSanteDto): Observable<TypeCentreSante> {
    const newType: TypeCentreSante = {
      id: `typecentre-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.typesSubject.value;
    this.typesSubject.next([...current, newType]);

    return of(newType);
  }

  /**
   * Met à jour un type de centre existant
   * TODO API: return this.http.put<TypeCentreSante>(`/api/types-centres-sante/${id}`, dto);
   */
  update(id: string, dto: UpdateTypeCentreSanteDto): Observable<TypeCentreSante | undefined> {
    const current = this.typesSubject.value;
    const index = current.findIndex(t => t.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: TypeCentreSante = {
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
   * Supprime un type de centre
   * TODO API: return this.http.delete<void>(`/api/types-centres-sante/${id}`);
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
   * Active/désactive un type de centre
   * TODO API: return this.http.patch<TypeCentreSante>(`/api/types-centres-sante/${id}/toggle`, { actif });
   */
  toggleActif(id: string, actif: boolean): Observable<TypeCentreSante | undefined> {
    return this.update(id, { actif });
  }
}
