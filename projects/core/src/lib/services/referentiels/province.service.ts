import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of, combineLatest } from 'rxjs';
import {
  Province,
  CreateProvinceDto,
  UpdateProvinceDto,
} from '../../models/referentiels/geographie.model';
import { MOCK_PROVINCES } from '../../mock-data/referentiels/provinces.mock';
import { RegionService } from './region.service';

@Injectable({
  providedIn: 'root',
})
export class ProvinceService {
  private provincesSubject = new BehaviorSubject<Province[]>(MOCK_PROVINCES);
  public provinces$ = this.provincesSubject.asObservable();

  constructor(private regionService: RegionService) {}

  /**
   * Récupère toutes les provinces
   */
  getAll(): Observable<Province[]> {
    return this.provinces$;
  }

  /**
   * Récupère toutes les provinces avec les données de région enrichies
   */
  getAllWithRegion(): Observable<Province[]> {
    return combineLatest([this.provinces$, this.regionService.regions$]).pipe(
      map(([provinces, regions]) => {
        return provinces.map((province) => ({
          ...province,
          region: regions.find((r) => r.id === province.region_id),
        }));
      })
    );
  }

  /**
   * Récupère une province par son ID
   */
  getById(id: string): Observable<Province | undefined> {
    return combineLatest([this.provinces$, this.regionService.regions$]).pipe(
      map(([provinces, regions]) => {
        const province = provinces.find((p) => p.id === id);
        if (province) {
          return {
            ...province,
            region: regions.find((r) => r.id === province.region_id),
          };
        }
        return undefined;
      })
    );
  }

  /**
   * Récupère les provinces d'une région
   */
  getByRegion(regionId: string): Observable<Province[]> {
    return combineLatest([this.provinces$, this.regionService.regions$]).pipe(
      map(([provinces, regions]) => {
        return provinces
          .filter((p) => p.region_id === regionId)
          .map((province) => ({
            ...province,
            region: regions.find((r) => r.id === province.region_id),
          }));
      })
    );
  }

  /**
   * Crée une nouvelle province
   */
  create(dto: CreateProvinceDto): Observable<Province> {
    const currentProvinces = this.provincesSubject.value;
    const newProvince: Province = {
      id: `prov-${String(currentProvinces.length + 1).padStart(3, '0')}`,
      ...dto,
      actif: dto.actif ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.provincesSubject.next([...currentProvinces, newProvince]);
    return of(newProvince);
  }

  /**
   * Met à jour une province
   */
  update(id: string, dto: UpdateProvinceDto): Observable<Province> {
    const currentProvinces = this.provincesSubject.value;
    const index = currentProvinces.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`Province non trouvée : ${id}`);
    }
    const updatedProvince: Province = {
      ...currentProvinces[index],
      ...dto,
      updated_at: new Date(),
    };
    const updatedProvinces = [...currentProvinces];
    updatedProvinces[index] = updatedProvince;
    this.provincesSubject.next(updatedProvinces);
    return of(updatedProvince);
  }

  /**
   * Supprime une province
   */
  delete(id: string): Observable<void> {
    const currentProvinces = this.provincesSubject.value;
    const filteredProvinces = currentProvinces.filter((p) => p.id !== id);
    this.provincesSubject.next(filteredProvinces);
    return of(void 0);
  }

  /**
   * Active/désactive une province
   */
  toggleActif(id: string): Observable<Province> {
    const currentProvinces = this.provincesSubject.value;
    const index = currentProvinces.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`Province non trouvée : ${id}`);
    }
    const updatedProvince: Province = {
      ...currentProvinces[index],
      actif: !currentProvinces[index].actif,
      updated_at: new Date(),
    };
    const updatedProvinces = [...currentProvinces];
    updatedProvinces[index] = updatedProvince;
    this.provincesSubject.next(updatedProvinces);
    return of(updatedProvince);
  }

  /**
   * Récupère uniquement les provinces actives
   */
  getActive(): Observable<Province[]> {
    return this.provinces$.pipe(
      map((provinces) => provinces.filter((p) => p.actif))
    );
  }
}
