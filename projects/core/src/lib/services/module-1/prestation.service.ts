import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Prestation, CreatePrestationDto, UpdatePrestationDto } from '../../models/module-1/prestation.model';
import { MOCK_PRESTATIONS } from '../../mock-data/module-1/prestations.mock';

/**
 * Service de gestion des Prestations
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/prestations                     -> getAll()
 * - GET    /api/prestations/:id                 -> getById(id)
 * - GET    /api/prestations/type/:typeId        -> getByType(typeSoinId)
 * - GET    /api/prestations/categorie/:cat      -> getByCategorie(categorie)
 * - POST   /api/prestations                     -> create(dto)
 * - PUT    /api/prestations/:id                 -> update(id, dto)
 * - DELETE /api/prestations/:id                 -> delete(id)
 * - GET    /api/prestations/search              -> search(query)
 */
@Injectable({
  providedIn: 'root'
})
export class PrestationService {
  private prestationsSubject = new BehaviorSubject<Prestation[]>(MOCK_PRESTATIONS);
  public prestations$ = this.prestationsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les prestations
   * TODO API: return this.http.get<Prestation[]>('/api/prestations');
   */
  getAll(): Observable<Prestation[]> {
    return this.prestations$;
  }

  /**
   * Récupère une prestation par son ID
   * TODO API: return this.http.get<Prestation>(`/api/prestations/${id}`);
   */
  getById(id: string): Observable<Prestation | undefined> {
    return this.prestations$.pipe(
      map(prestations => prestations.find(p => p.id === id))
    );
  }

  /**
   * Récupère les prestations par type de soin
   * TODO API: return this.http.get<Prestation[]>(`/api/prestations/type/${typeSoinId}`);
   */
  getByType(typeSoinId: string): Observable<Prestation[]> {
    return this.prestations$.pipe(
      map(prestations => prestations.filter(p => p.typeSoinId === typeSoinId))
    );
  }

  /**
   * Récupère les prestations par catégorie
   * TODO API: return this.http.get<Prestation[]>(`/api/prestations/categorie/${categorie}`);
   */
  getByCategorie(categorie: 'CONSULTATION' | 'EXAMEN' | 'HOSPITALISATION' | 'PHARMACIE' | 'AUTRE'): Observable<Prestation[]> {
    return this.prestations$.pipe(
      map(prestations => prestations.filter(p => p.categoriePrestation === categorie))
    );
  }

  /**
   * Récupère les prestations actives uniquement
   * TODO API: return this.http.get<Prestation[]>('/api/prestations/actives');
   */
  getActives(): Observable<Prestation[]> {
    return this.prestations$.pipe(
      map(prestations => prestations.filter(p => p.actif))
    );
  }

  /**
   * Crée une nouvelle prestation
   * TODO API: return this.http.post<Prestation>('/api/prestations', dto);
   */
  create(dto: CreatePrestationDto): Observable<Prestation> {
    const newPrestation: Prestation = {
      id: `prest-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.prestationsSubject.value;
    this.prestationsSubject.next([...current, newPrestation]);

    return of(newPrestation);
  }

  /**
   * Met à jour une prestation existante
   * TODO API: return this.http.put<Prestation>(`/api/prestations/${id}`, dto);
   */
  update(id: string, dto: UpdatePrestationDto): Observable<Prestation | undefined> {
    const current = this.prestationsSubject.value;
    const index = current.findIndex(p => p.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: Prestation = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.prestationsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une prestation
   * TODO API: return this.http.delete<void>(`/api/prestations/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.prestationsSubject.value;
    const filtered = current.filter(p => p.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.prestationsSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche de prestations par code ou libellé
   * TODO API: return this.http.get<Prestation[]>(`/api/prestations/search?q=${query}`);
   */
  search(query: string): Observable<Prestation[]> {
    const lowerQuery = query.toLowerCase();
    return this.prestations$.pipe(
      map(prestations => prestations.filter(p =>
        p.code.toLowerCase().includes(lowerQuery) ||
        p.libelle.toLowerCase().includes(lowerQuery) ||
        p.description?.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Active/désactive une prestation
   * TODO API: return this.http.patch<Prestation>(`/api/prestations/${id}/toggle`, { actif });
   */
  toggleActif(id: string, actif: boolean): Observable<Prestation | undefined> {
    return this.update(id, { actif });
  }

  /**
   * Statistiques des prestations
   * TODO API: return this.http.get<any>('/api/prestations/statistics');
   */
  getStatistics(): Observable<{
    total: number;
    actives: number;
    consultations: number;
    examens: number;
    hospitalisations: number;
    pharmacie: number;
    autres: number;
  }> {
    return this.prestations$.pipe(
      map(prestations => ({
        total: prestations.length,
        actives: prestations.filter(p => p.actif).length,
        consultations: prestations.filter(p => p.categoriePrestation === 'CONSULTATION').length,
        examens: prestations.filter(p => p.categoriePrestation === 'EXAMEN').length,
        hospitalisations: prestations.filter(p => p.categoriePrestation === 'HOSPITALISATION').length,
        pharmacie: prestations.filter(p => p.categoriePrestation === 'PHARMACIE').length,
        autres: prestations.filter(p => p.categoriePrestation === 'AUTRE').length,
      }))
    );
  }
}
