import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { CentreSante, CreateCentreSanteDto, UpdateCentreSanteDto } from '../../models/module-1/centre-sante.model';
import { MOCK_CENTRES_SANTE } from '../../mock-data/module-1/centres-sante.mock';

/**
 * Service de gestion des Centres de Santé
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/centres-sante                  -> getAll()
 * - GET    /api/centres-sante/:id              -> getById(id)
 * - GET    /api/centres-sante/type/:typeId     -> getByType(typeId)
 * - GET    /api/centres-sante/region/:regionId -> getByRegion(regionId)
 * - GET    /api/centres-sante/search           -> search(query, filters)
 * - POST   /api/centres-sante                  -> create(dto)
 * - PUT    /api/centres-sante/:id              -> update(id, dto)
 * - DELETE /api/centres-sante/:id              -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class CentreSanteService {
  private centresSubject = new BehaviorSubject<CentreSante[]>(MOCK_CENTRES_SANTE);
  public centres$ = this.centresSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les centres de santé
   * TODO API: return this.http.get<CentreSante[]>('/api/centres-sante');
   */
  getAll(): Observable<CentreSante[]> {
    return this.centres$;
  }

  /**
   * Récupère un centre de santé par son ID
   * TODO API: return this.http.get<CentreSante>(`/api/centres-sante/${id}`);
   */
  getById(id: string): Observable<CentreSante | undefined> {
    return this.centres$.pipe(
      map(centres => centres.find(c => c.id === id))
    );
  }

  /**
   * Récupère les centres par type
   * TODO API: return this.http.get<CentreSante[]>(`/api/centres-sante/type/${typeId}`);
   */
  getByType(typeId: string): Observable<CentreSante[]> {
    return this.centres$.pipe(
      map(centres => centres.filter(c => c.typeCentreSanteId === typeId))
    );
  }

  /**
   * Récupère les centres par région
   * TODO API: return this.http.get<CentreSante[]>(`/api/centres-sante/region/${regionId}`);
   */
  getByRegion(regionId: string): Observable<CentreSante[]> {
    return this.centres$.pipe(
      map(centres => centres.filter(c => c.regionId === regionId))
    );
  }

  /**
   * Récupère les centres par province
   * TODO API: return this.http.get<CentreSante[]>(`/api/centres-sante/province/${provinceId}`);
   */
  getByProvince(provinceId: string): Observable<CentreSante[]> {
    return this.centres$.pipe(
      map(centres => centres.filter(c => c.provinceId === provinceId))
    );
  }

  /**
   * Récupère les centres par commune
   * TODO API: return this.http.get<CentreSante[]>(`/api/centres-sante/commune/${communeId}`);
   */
  getByCommune(communeId: string): Observable<CentreSante[]> {
    return this.centres$.pipe(
      map(centres => centres.filter(c => c.communeId === communeId))
    );
  }

  /**
   * Récupère les centres actifs uniquement
   * TODO API: return this.http.get<CentreSante[]>('/api/centres-sante/actifs');
   */
  getActifs(): Observable<CentreSante[]> {
    return this.centres$.pipe(
      map(centres => centres.filter(c => c.statut === 'ACTIF'))
    );
  }

  /**
   * Crée un nouveau centre de santé
   * TODO API: return this.http.post<CentreSante>('/api/centres-sante', dto);
   */
  create(dto: CreateCentreSanteDto): Observable<CentreSante> {
    const newCentre: CentreSante = {
      id: `centre-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.centresSubject.value;
    this.centresSubject.next([...current, newCentre]);

    return of(newCentre);
  }

  /**
   * Met à jour un centre de santé existant
   * TODO API: return this.http.put<CentreSante>(`/api/centres-sante/${id}`, dto);
   */
  update(id: string, dto: UpdateCentreSanteDto): Observable<CentreSante | undefined> {
    const current = this.centresSubject.value;
    const index = current.findIndex(c => c.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: CentreSante = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.centresSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un centre de santé
   * TODO API: return this.http.delete<void>(`/api/centres-sante/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const current = this.centresSubject.value;
    const filtered = current.filter(c => c.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.centresSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche de centres par nom ou adresse
   * TODO API: return this.http.get<CentreSante[]>(`/api/centres-sante/search?q=${query}`);
   */
  search(query: string): Observable<CentreSante[]> {
    const lowerQuery = query.toLowerCase();
    return this.centres$.pipe(
      map(centres => centres.filter(c =>
        c.nom.toLowerCase().includes(lowerQuery) ||
        c.adresse?.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Active/désactive un centre de santé
   * TODO API: return this.http.patch<CentreSante>(`/api/centres-sante/${id}/toggle`, { statut });
   */
  toggleActif(id: string, actif: boolean): Observable<CentreSante | undefined> {
    const statut: 'ACTIF' | 'INACTIF' = actif ? 'ACTIF' : 'INACTIF';
    return this.update(id, { statut });
  }

  /**
   * Statistiques des centres de santé
   * TODO API: return this.http.get<any>('/api/centres-sante/statistics');
   */
  getStatistics(): Observable<{
    total: number;
    actifs: number;
    parRegion: Record<string, number>;
  }> {
    return this.centres$.pipe(
      map(centres => {
        const parRegion: Record<string, number> = {};
        centres.forEach(c => {
          if (c.regionId) {
            parRegion[c.regionId] = (parRegion[c.regionId] || 0) + 1;
          }
        });

        return {
          total: centres.length,
          actifs: centres.filter(c => c.statut === 'ACTIF').length,
          parRegion,
        };
      })
    );
  }
}
