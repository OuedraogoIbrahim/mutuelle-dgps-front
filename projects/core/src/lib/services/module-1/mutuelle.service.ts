import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Mutuelle, CreateMutuelleDto, UpdateMutuelleDto } from '../../models/module-1/mutuelle.model';
import { MOCK_MUTUELLES } from '../../mock-data/module-1/mutuelles.mock';

/**
 * Service de gestion des Mutuelles
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/mutuelles                  -> getAll()
 * - GET    /api/mutuelles/:id              -> getById(id)
 * - GET    /api/mutuelles/union/:id        -> getByUnion(unionId)
 * - GET    /api/mutuelles/type/:type       -> getByType(type)
 * - POST   /api/mutuelles                  -> create(dto)
 * - PUT    /api/mutuelles/:id              -> update(id, dto)
 * - DELETE /api/mutuelles/:id              -> delete(id)
 * - GET    /api/mutuelles/search           -> search(query)
 * - GET    /api/mutuelles/statistics       -> getStatistics()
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
   * Récupère les mutuelles d'une union
   * TODO API: return this.http.get<Mutuelle[]>(`/api/mutuelles/union/${unionId}`);
   */
  getByUnion(unionId: string): Observable<Mutuelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.unionId === unionId))
    );
  }

  /**
   * Récupère les mutuelles par type
   * TODO API: return this.http.get<Mutuelle[]>(`/api/mutuelles/type/${type}`);
   */
  getByType(type: 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'MIXTE'): Observable<Mutuelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => m.typeMutuelle === type))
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
   * Récupère les mutuelles sans union (indépendantes)
   * TODO API: return this.http.get<Mutuelle[]>('/api/mutuelles?independantes=true');
   */
  getIndependantes(): Observable<Mutuelle[]> {
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m => !m.unionId))
    );
  }

  /**
   * Crée une nouvelle mutuelle
   * TODO API: return this.http.post<Mutuelle>('/api/mutuelles', dto);
   */
  create(dto: CreateMutuelleDto): Observable<Mutuelle> {
    const newMutuelle: Mutuelle = {
      id: `mut-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.mutuellesSubject.value;
    this.mutuellesSubject.next([...current, newMutuelle]);

    return of(newMutuelle);
  }

  /**
   * Met à jour une mutuelle existante
   * TODO API: return this.http.put<Mutuelle>(`/api/mutuelles/${id}`, dto);
   */
  update(id: string, dto: UpdateMutuelleDto): Observable<Mutuelle | undefined> {
    const current = this.mutuellesSubject.value;
    const index = current.findIndex(m => m.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: Mutuelle = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.mutuellesSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une mutuelle
   * TODO API: return this.http.delete<void>(`/api/mutuelles/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.mutuellesSubject.value;
    const filtered = current.filter(m => m.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.mutuellesSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche de mutuelles par nom, code ou sigle
   * TODO API: return this.http.get<Mutuelle[]>(`/api/mutuelles/search?q=${query}`);
   */
  search(query: string): Observable<Mutuelle[]> {
    const lowerQuery = query.toLowerCase();
    return this.mutuelles$.pipe(
      map(mutuelles => mutuelles.filter(m =>
        m.nom.toLowerCase().includes(lowerQuery) ||
        m.code.toLowerCase().includes(lowerQuery) ||
        m.sigle?.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Statistiques globales des mutuelles
   * TODO API: return this.http.get<any>('/api/mutuelles/statistics');
   */
  getStatistics(): Observable<{
    total: number;
    actives: number;
    communautaires: number;
    professionnelles: number;
    totalAdherents: number;
  }> {
    return this.mutuelles$.pipe(
      map(mutuelles => ({
        total: mutuelles.length,
        actives: mutuelles.filter(m => m.statut === 'ACTIVE').length,
        communautaires: mutuelles.filter(m => m.typeMutuelle === 'COMMUNAUTAIRE').length,
        professionnelles: mutuelles.filter(m => m.typeMutuelle === 'PROFESSIONNELLE').length,
        totalAdherents: mutuelles.reduce((sum, m) => sum + (m.nombreAdherentsActifs || 0), 0),
      }))
    );
  }
}
