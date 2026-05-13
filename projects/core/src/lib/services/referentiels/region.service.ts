import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import {
  Region,
  CreateRegionDto,
  UpdateRegionDto,
} from '../../models/referentiels/geographie.model';
import { MOCK_REGIONS } from '../../mock-data/referentiels/regions.mock';

@Injectable({
  providedIn: 'root',
})
export class RegionService {
  private regionsSubject = new BehaviorSubject<Region[]>(MOCK_REGIONS);
  public regions$ = this.regionsSubject.asObservable();

  constructor() {}

  /**
   * Récupère toutes les régions
   */
  getAll(): Observable<Region[]> {
    return this.regions$;
  }

  /**
   * Récupère une région par son ID
   */
  getById(id: string): Observable<Region | undefined> {
    return this.regions$.pipe(
      map((regions) => regions.find((r) => r.id === id))
    );
  }

  /**
   * Récupère une région par son code
   */
  getByCode(code: string): Observable<Region | undefined> {
    return this.regions$.pipe(
      map((regions) => regions.find((r) => r.code === code))
    );
  }

  /**
   * Crée une nouvelle région
   */
  create(dto: CreateRegionDto): Observable<Region> {
    const currentRegions = this.regionsSubject.value;
    const newRegion: Region = {
      id: `reg-${String(currentRegions.length + 1).padStart(3, '0')}`,
      ...dto,
      actif: dto.actif ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.regionsSubject.next([...currentRegions, newRegion]);
    return of(newRegion);
  }

  /**
   * Met à jour une région
   */
  update(id: string, dto: UpdateRegionDto): Observable<Region> {
    const currentRegions = this.regionsSubject.value;
    const index = currentRegions.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Région non trouvée : ${id}`);
    }
    const updatedRegion: Region = {
      ...currentRegions[index],
      ...dto,
      updated_at: new Date(),
    };
    const updatedRegions = [...currentRegions];
    updatedRegions[index] = updatedRegion;
    this.regionsSubject.next(updatedRegions);
    return of(updatedRegion);
  }

  /**
   * Supprime une région
   */
  delete(id: string): Observable<void> {
    const currentRegions = this.regionsSubject.value;
    const filteredRegions = currentRegions.filter((r) => r.id !== id);
    this.regionsSubject.next(filteredRegions);
    return of(void 0);
  }

  /**
   * Active/désactive une région
   */
  toggleActif(id: string): Observable<Region> {
    const currentRegions = this.regionsSubject.value;
    const index = currentRegions.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Région non trouvée : ${id}`);
    }
    const updatedRegion: Region = {
      ...currentRegions[index],
      actif: !currentRegions[index].actif,
      updated_at: new Date(),
    };
    const updatedRegions = [...currentRegions];
    updatedRegions[index] = updatedRegion;
    this.regionsSubject.next(updatedRegions);
    return of(updatedRegion);
  }

  /**
   * Récupère uniquement les régions actives
   */
  getActive(): Observable<Region[]> {
    return this.regions$.pipe(map((regions) => regions.filter((r) => r.actif)));
  }
}
