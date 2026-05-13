import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of, combineLatest } from 'rxjs';
import {
  Localite,
  CreateLocaliteDto,
  UpdateLocaliteDto,
} from '../../models/referentiels/geographie.model';
import { MOCK_LOCALITES } from '../../mock-data/referentiels/localites.mock';
import { CommuneService } from './commune.service';

@Injectable({
  providedIn: 'root',
})
export class LocaliteService {
  private localitesSubject = new BehaviorSubject<Localite[]>(MOCK_LOCALITES);
  public localites$ = this.localitesSubject.asObservable();

  constructor(private communeService: CommuneService) {}

  /**
   * Récupère toutes les localités
   */
  getAll(): Observable<Localite[]> {
    return this.localites$;
  }

  /**
   * Récupère toutes les localités avec les données de commune enrichies
   */
  getAllWithCommune(): Observable<Localite[]> {
    return combineLatest([
      this.localites$,
      this.communeService.getAllWithProvince(),
    ]).pipe(
      map(([localites, communes]) => {
        return localites.map((localite) => ({
          ...localite,
          commune: communes.find((c) => c.id === localite.commune_id),
        }));
      })
    );
  }

  /**
   * Récupère une localité par son ID
   */
  getById(id: string): Observable<Localite | undefined> {
    return combineLatest([
      this.localites$,
      this.communeService.getAllWithProvince(),
    ]).pipe(
      map(([localites, communes]) => {
        const localite = localites.find((l) => l.id === id);
        if (localite) {
          return {
            ...localite,
            commune: communes.find((c) => c.id === localite.commune_id),
          };
        }
        return undefined;
      })
    );
  }

  /**
   * Récupère les localités d'une commune
   */
  getByCommune(communeId: string): Observable<Localite[]> {
    return combineLatest([
      this.localites$,
      this.communeService.getAllWithProvince(),
    ]).pipe(
      map(([localites, communes]) => {
        return localites
          .filter((l) => l.commune_id === communeId)
          .map((localite) => ({
            ...localite,
            commune: communes.find((c) => c.id === localite.commune_id),
          }));
      })
    );
  }

  /**
   * Crée une nouvelle localité
   */
  create(dto: CreateLocaliteDto): Observable<Localite> {
    const currentLocalites = this.localitesSubject.value;
    const newLocalite: Localite = {
      id: `loc-${String(currentLocalites.length + 1).padStart(3, '0')}`,
      ...dto,
      actif: dto.actif ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.localitesSubject.next([...currentLocalites, newLocalite]);
    return of(newLocalite);
  }

  /**
   * Met à jour une localité
   */
  update(id: string, dto: UpdateLocaliteDto): Observable<Localite> {
    const currentLocalites = this.localitesSubject.value;
    const index = currentLocalites.findIndex((l) => l.id === id);
    if (index === -1) {
      throw new Error(`Localité non trouvée : ${id}`);
    }
    const updatedLocalite: Localite = {
      ...currentLocalites[index],
      ...dto,
      updated_at: new Date(),
    };
    const updatedLocalites = [...currentLocalites];
    updatedLocalites[index] = updatedLocalite;
    this.localitesSubject.next(updatedLocalites);
    return of(updatedLocalite);
  }

  /**
   * Supprime une localité
   */
  delete(id: string): Observable<void> {
    const currentLocalites = this.localitesSubject.value;
    const filteredLocalites = currentLocalites.filter((l) => l.id !== id);
    this.localitesSubject.next(filteredLocalites);
    return of(void 0);
  }

  /**
   * Active/désactive une localité
   */
  toggleActif(id: string): Observable<Localite> {
    const currentLocalites = this.localitesSubject.value;
    const index = currentLocalites.findIndex((l) => l.id === id);
    if (index === -1) {
      throw new Error(`Localité non trouvée : ${id}`);
    }
    const updatedLocalite: Localite = {
      ...currentLocalites[index],
      actif: !currentLocalites[index].actif,
      updated_at: new Date(),
    };
    const updatedLocalites = [...currentLocalites];
    updatedLocalites[index] = updatedLocalite;
    this.localitesSubject.next(updatedLocalites);
    return of(updatedLocalite);
  }

  /**
   * Récupère uniquement les localités actives
   */
  getActive(): Observable<Localite[]> {
    return this.localites$.pipe(
      map((localites) => localites.filter((l) => l.actif))
    );
  }

  /**
   * Récupère les localités par type
   */
  getByType(type: 'VILLAGE' | 'SECTEUR' | 'QUARTIER'): Observable<Localite[]> {
    return this.localites$.pipe(
      map((localites) => localites.filter((l) => l.type === type))
    );
  }
}
