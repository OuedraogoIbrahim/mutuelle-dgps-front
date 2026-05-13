import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { SystemeAdhesion, CreateSystemeAdhesionDto, UpdateSystemeAdhesionDto } from '../../models/module-1/systeme-adhesion.model';
import { MOCK_SYSTEMES_ADHESION } from '../../mock-data/module-1/systemes-adhesion.mock';

/**
 * Service de gestion des Systèmes d'Adhésion
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/systemes-adhesion          -> getAll()
 * - GET    /api/systemes-adhesion/:id      -> getById(id)
 * - GET    /api/systemes-adhesion/actifs   -> getActifs()
 * - POST   /api/systemes-adhesion          -> create(dto)
 * - PUT    /api/systemes-adhesion/:id      -> update(id, dto)
 * - DELETE /api/systemes-adhesion/:id      -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class SystemeAdhesionService {
  private systemesSubject = new BehaviorSubject<SystemeAdhesion[]>(MOCK_SYSTEMES_ADHESION);
  public systemes$ = this.systemesSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les systèmes d'adhésion
   * TODO API: return this.http.get<SystemeAdhesion[]>('/api/systemes-adhesion');
   */
  getAll(): Observable<SystemeAdhesion[]> {
    return this.systemes$;
  }

  /**
   * Récupère un système d'adhésion par son ID
   * TODO API: return this.http.get<SystemeAdhesion>(`/api/systemes-adhesion/${id}`);
   */
  getById(id: string): Observable<SystemeAdhesion | undefined> {
    return this.systemes$.pipe(
      map(systemes => systemes.find(s => s.id === id))
    );
  }

  /**
   * Récupère les systèmes actifs uniquement
   * TODO API: return this.http.get<SystemeAdhesion[]>('/api/systemes-adhesion/actifs');
   */
  getActifs(): Observable<SystemeAdhesion[]> {
    return this.systemes$.pipe(
      map(systemes => systemes.filter(s => s.actif))
    );
  }

  /**
   * Récupère les systèmes par type
   * TODO API: return this.http.get<SystemeAdhesion[]>(`/api/systemes-adhesion/type/${type}`);
   */
  getByType(type: 'INDIVIDUEL' | 'FAMILIAL' | 'GROUPE' | 'AUTRE'): Observable<SystemeAdhesion[]> {
    return this.systemes$.pipe(
      map(systemes => systemes.filter(s => s.typeSysteme === type))
    );
  }

  /**
   * Crée un nouveau système d'adhésion
   * TODO API: return this.http.post<SystemeAdhesion>('/api/systemes-adhesion', dto);
   */
  create(dto: CreateSystemeAdhesionDto): Observable<SystemeAdhesion> {
    const newSysteme: SystemeAdhesion = {
      id: `sys-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.systemesSubject.value;
    this.systemesSubject.next([...current, newSysteme]);

    return of(newSysteme);
  }

  /**
   * Met à jour un système d'adhésion existant
   * TODO API: return this.http.put<SystemeAdhesion>(`/api/systemes-adhesion/${id}`, dto);
   */
  update(id: string, dto: UpdateSystemeAdhesionDto): Observable<SystemeAdhesion | undefined> {
    const current = this.systemesSubject.value;
    const index = current.findIndex(s => s.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: SystemeAdhesion = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.systemesSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un système d'adhésion
   * TODO API: return this.http.delete<void>(`/api/systemes-adhesion/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.systemesSubject.value;
    const filtered = current.filter(s => s.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.systemesSubject.next(filtered);
    return of(true);
  }

  /**
   * Active/désactive un système d'adhésion
   * TODO API: return this.http.patch<SystemeAdhesion>(`/api/systemes-adhesion/${id}/toggle`, { actif });
   */
  toggleActif(id: string, actif: boolean): Observable<SystemeAdhesion | undefined> {
    return this.update(id, { actif });
  }
}
