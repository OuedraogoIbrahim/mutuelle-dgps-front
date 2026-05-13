import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of, combineLatest } from 'rxjs';
import {
  Commune,
  CreateCommuneDto,
  UpdateCommuneDto,
} from '../../models/referentiels/geographie.model';
import { MOCK_COMMUNES } from '../../mock-data/referentiels/communes.mock';
import { ProvinceService } from './province.service';

@Injectable({
  providedIn: 'root',
})
export class CommuneService {
  private communesSubject = new BehaviorSubject<Commune[]>(MOCK_COMMUNES);
  public communes$ = this.communesSubject.asObservable();

  constructor(private provinceService: ProvinceService) {}

  /**
   * Récupère toutes les communes
   */
  getAll(): Observable<Commune[]> {
    return this.communes$;
  }

  /**
   * Récupère toutes les communes avec les données de province enrichies
   */
  getAllWithProvince(): Observable<Commune[]> {
    return combineLatest([
      this.communes$,
      this.provinceService.getAllWithRegion(),
    ]).pipe(
      map(([communes, provinces]) => {
        return communes.map((commune) => ({
          ...commune,
          province: provinces.find((p) => p.id === commune.province_id),
        }));
      })
    );
  }

  /**
   * Récupère une commune par son ID
   */
  getById(id: string): Observable<Commune | undefined> {
    return combineLatest([
      this.communes$,
      this.provinceService.getAllWithRegion(),
    ]).pipe(
      map(([communes, provinces]) => {
        const commune = communes.find((c) => c.id === id);
        if (commune) {
          return {
            ...commune,
            province: provinces.find((p) => p.id === commune.province_id),
          };
        }
        return undefined;
      })
    );
  }

  /**
   * Récupère les communes d'une province
   */
  getByProvince(provinceId: string): Observable<Commune[]> {
    return combineLatest([
      this.communes$,
      this.provinceService.getAllWithRegion(),
    ]).pipe(
      map(([communes, provinces]) => {
        return communes
          .filter((c) => c.province_id === provinceId)
          .map((commune) => ({
            ...commune,
            province: provinces.find((p) => p.id === commune.province_id),
          }));
      })
    );
  }

  /**
   * Crée une nouvelle commune
   */
  create(dto: CreateCommuneDto): Observable<Commune> {
    const currentCommunes = this.communesSubject.value;
    const newCommune: Commune = {
      id: `com-${String(currentCommunes.length + 1).padStart(3, '0')}`,
      ...dto,
      actif: dto.actif ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.communesSubject.next([...currentCommunes, newCommune]);
    return of(newCommune);
  }

  /**
   * Met à jour une commune
   */
  update(id: string, dto: UpdateCommuneDto): Observable<Commune> {
    const currentCommunes = this.communesSubject.value;
    const index = currentCommunes.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Commune non trouvée : ${id}`);
    }
    const updatedCommune: Commune = {
      ...currentCommunes[index],
      ...dto,
      updated_at: new Date(),
    };
    const updatedCommunes = [...currentCommunes];
    updatedCommunes[index] = updatedCommune;
    this.communesSubject.next(updatedCommunes);
    return of(updatedCommune);
  }

  /**
   * Supprime une commune
   */
  delete(id: string): Observable<void> {
    const currentCommunes = this.communesSubject.value;
    const filteredCommunes = currentCommunes.filter((c) => c.id !== id);
    this.communesSubject.next(filteredCommunes);
    return of(void 0);
  }

  /**
   * Active/désactive une commune
   */
  toggleActif(id: string): Observable<Commune> {
    const currentCommunes = this.communesSubject.value;
    const index = currentCommunes.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Commune non trouvée : ${id}`);
    }
    const updatedCommune: Commune = {
      ...currentCommunes[index],
      actif: !currentCommunes[index].actif,
      updated_at: new Date(),
    };
    const updatedCommunes = [...currentCommunes];
    updatedCommunes[index] = updatedCommune;
    this.communesSubject.next(updatedCommunes);
    return of(updatedCommune);
  }

  /**
   * Récupère uniquement les communes actives
   */
  getActive(): Observable<Commune[]> {
    return this.communes$.pipe(map((communes) => communes.filter((c) => c.actif)));
  }

  /**
   * Récupère les communes urbaines
   */
  getUrbaines(): Observable<Commune[]> {
    return this.communes$.pipe(
      map((communes) => communes.filter((c) => c.type === 'URBAINE'))
    );
  }

  /**
   * Récupère les communes rurales
   */
  getRurales(): Observable<Commune[]> {
    return this.communes$.pipe(
      map((communes) => communes.filter((c) => c.type === 'RURALE'))
    );
  }
}
