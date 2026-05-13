import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Parrain, CreateParrainDto } from '../../models/module-1/parrain.model';

/**
 * Service de gestion des Parrains
 * 
 * TODO API - Endpoints futurs :
 * - GET    /api/parrains                -> getAll()
 * - GET    /api/parrains/:id            -> getById(id)
 * - POST   /api/parrains                -> create(dto)
 * - PUT    /api/parrains/:id            -> update(id, dto)
 * - DELETE /api/parrains/:id            -> delete(id)
 */
@Injectable({
  providedIn: 'root'
})
export class ParrainService {
  // Mock data initial
  private mockParrains: Parrain[] = [
    {
      id: 'parrain-1',
      matricule: 'PAR-001',
      nom: 'Fondation Education Pour Tous',
      prenom: '',
      telephone: '+221 77 123 45 67',
      email: 'contact@educationpourtous.org',
      adresse: 'Rue 12, Plateau',
      ville: 'Dakar',
      localite: 'Dakar',
      localiteCode: 'DKR',
      typeParrainage: 'INDIVIDUEL',
      nombreFilleuls: 5,
      statut: 'ACTIF',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    },
    {
      id: 'parrain-2',
      matricule: 'PAR-002',
      nom: 'ONG Santé et Développement',
      prenom: '',
      telephone: '+221 78 234 56 78',
      email: 'info@santedeveloppement.sn',
      adresse: 'Avenue Blaise Diagne',
      ville: 'Thiès',
      localite: 'Thiès',
      localiteCode: 'THS',
      typeParrainage: 'FAMILLE',
      nombreFilleuls: 8,
      statut: 'ACTIF',
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-02-10')
    }
  ];

  private parrainsSubject = new BehaviorSubject<Parrain[]>(this.mockParrains);
  public parrains$ = this.parrainsSubject.asObservable();

  constructor() {
    // TODO API: constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les parrains
   * TODO API: return this.http.get<Parrain[]>('/api/parrains');
   */
  getAll(): Observable<Parrain[]> {
    return this.parrains$;
  }

  /**
   * Récupère un parrain par son ID
   * TODO API: return this.http.get<Parrain>(`/api/parrains/${id}`);
   */
  getById(id: string): Observable<Parrain | undefined> {
    return this.parrains$.pipe(
      map(parrains => parrains.find(p => p.id === id))
    );
  }

  /**
   * Crée un nouveau parrain
   * TODO API: return this.http.post<Parrain>('/api/parrains', dto);
   */
  create(dto: CreateParrainDto): Observable<Parrain> {
    const currentParrains = this.parrainsSubject.value;
    const nextNumber = currentParrains.length + 1;
    
    const newParrain: Parrain = {
      id: `parrain-${Date.now()}`,
      matricule: `PAR-${String(nextNumber).padStart(3, '0')}`,
      nom: dto.nom,
      prenom: dto.prenom,
      nip: dto.nip,
      adresse: dto.adresse,
      telephone: dto.telephone,
      email: dto.email,
      ville: dto.ville,
      localite: dto.localite,
      localiteCode: dto.localiteCode,
      typeParrainage: dto.typeParrainage || 'INDIVIDUEL',
      nombreFilleuls: 0,
      statut: dto.statut || 'ACTIF',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.parrainsSubject.next([...currentParrains, newParrain]);
    return of(newParrain);
  }

  /**
   * Mise à jour d'un parrain
   * TODO API: return this.http.put<Parrain>(`/api/parrains/${id}`, dto);
   */
  update(id: string, dto: Partial<CreateParrainDto>): Observable<Parrain | undefined> {
    const currentParrains = this.parrainsSubject.value;
    const parrain = currentParrains.find(p => p.id === id);

    if (!parrain) {
      return of(undefined);
    }

    const updatedParrain: Parrain = {
      ...parrain,
      nom: dto.nom ?? parrain.nom,
      prenom: dto.prenom ?? parrain.prenom,
      nip: dto.nip ?? parrain.nip,
      adresse: dto.adresse ?? parrain.adresse,
      telephone: dto.telephone ?? parrain.telephone,
      email: dto.email ?? parrain.email,
      ville: dto.ville ?? parrain.ville,
      localite: dto.localite ?? parrain.localite,
      localiteCode: dto.localiteCode ?? parrain.localiteCode,
      typeParrainage: dto.typeParrainage ?? parrain.typeParrainage,
      statut: dto.statut ?? parrain.statut,
      updatedAt: new Date()
    };

    this.parrainsSubject.next(
      currentParrains.map(p => p.id === id ? updatedParrain : p)
    );
    return of(updatedParrain);
  }

  /**
   * Supprime un parrain
   * TODO API: return this.http.delete<void>(`/api/parrains/${id}`);
   */
  delete(id: string): Observable<boolean> {
    const currentParrains = this.parrainsSubject.value;
    this.parrainsSubject.next(currentParrains.filter(p => p.id !== id));
    return of(true);
  }
}
