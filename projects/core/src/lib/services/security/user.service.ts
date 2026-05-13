import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { User, CreateUserDto, UpdateUserDto } from '../../models/security/user.model';
import { MOCK_USERS } from '../../mock-data/security/users.mock';
import { MOCK_ROLES_WITH_PERMISSIONS } from '../../mock-data/security/roles.mock';

/**
 * Service de gestion des Utilisateurs
 * 
 * Architecture actuelle : BehaviorSubject avec données mock
 * 
 * TODO - Migration API :
 * 1. Injecter HttpClient
 * 2. Remplacer BehaviorSubject par des appels HTTP
 * 3. Implémenter la gestion d'erreurs
 * 4. Ajouter le loading state
 * 
 * Endpoints API futurs :
 * - GET    /api/v1/users              -> getAll()
 * - GET    /api/v1/users/:id          -> getById(id)
 * - POST   /api/v1/users              -> create(dto)
 * - PUT    /api/v1/users/:id          -> update(id, dto)
 * - DELETE /api/v1/users/:id          -> delete(id)
 * - GET    /api/v1/users/role/:roleId -> getByRole(roleId)
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>(MOCK_USERS);
  public users$ = this.usersSubject.asObservable();

  constructor() {
    // TODO API: Injecter HttpClient
    // constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les utilisateurs
   * 
   * @returns Observable<User[]>
   * 
   * TODO API:
   * return this.http.get<User[]>('/api/v1/users');
   */
  getAll(): Observable<User[]> {
    return this.users$;
  }

  /**
   * Récupère un utilisateur par son ID
   * 
   * @param id - ID de l'utilisateur
   * @returns Observable<User | undefined>
   * 
   * TODO API:
   * return this.http.get<User>(`/api/v1/users/${id}`);
   */
  getById(id: string): Observable<User | undefined> {
    return this.users$.pipe(
      map(users => users.find(u => u.id === id))
    );
  }

  /**
   * Récupère les utilisateurs par rôle
   * 
   * @param roleId - ID du rôle
   * @returns Observable<User[]>
   * 
   * TODO API:
   * return this.http.get<User[]>(`/api/v1/users/role/${roleId}`);
   */
  getByRole(roleId: string): Observable<User[]> {
    return this.users$.pipe(
      map(users => users.filter(u => u.roleId === roleId))
    );
  }

  /**
   * Récupère les utilisateurs par mutuelle
   * 
   * @param mutuelleId - ID de la mutuelle
   * @returns Observable<User[]>
   * 
   * TODO API:
   * return this.http.get<User[]>(`/api/v1/users?mutuelleId=${mutuelleId}`);
   */
  getByMutuelle(mutuelleId: string): Observable<User[]> {
    return this.users$.pipe(
      map(users => users.filter(u => u.mutuelleId === mutuelleId))
    );
  }

  /**
   * Récupère les utilisateurs actifs
   * 
   * @returns Observable<User[]>
   * 
   * TODO API:
   * return this.http.get<User[]>(`/api/v1/users?actif=true`);
   */
  getActive(): Observable<User[]> {
    return this.users$.pipe(
      map(users => users.filter(u => u.actif))
    );
  }

  /**
   * Crée un nouvel utilisateur
   * 
   * @param dto - Données de création
   * @returns Observable<User>
   * 
   * TODO API:
   * return this.http.post<User>('/api/v1/users', dto);
   */
  create(dto: CreateUserDto): Observable<User> {
    const role = MOCK_ROLES_WITH_PERMISSIONS.find(r => r.id === dto.roleId);
    
    const newUser: User = {
      id: `user-${Date.now()}`,
      ...dto,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.usersSubject.value;
    this.usersSubject.next([...current, newUser]);

    return of(newUser);
  }

  /**
   * Met à jour un utilisateur existant
   * 
   * @param id - ID de l'utilisateur
   * @param dto - Données de mise à jour
   * @returns Observable<User | undefined>
   * 
   * TODO API:
   * return this.http.put<User>(`/api/v1/users/${id}`, dto);
   */
  update(id: string, dto: UpdateUserDto): Observable<User | undefined> {
    const current = this.usersSubject.value;
    const index = current.findIndex(u => u.id === id);

    if (index === -1) {
      return of(undefined);
    }

    let role = current[index].role;
    if (dto.roleId && dto.roleId !== current[index].roleId) {
      role = MOCK_ROLES_WITH_PERMISSIONS.find(r => r.id === dto.roleId);
    }

    const updated: User = {
      ...current[index],
      ...dto,
      role,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.usersSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un utilisateur (désactivation)
   * 
   * @param id - ID de l'utilisateur
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.delete<void>(`/api/v1/users/${id}`).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  delete(id: string): Observable<boolean> {
    const current = this.usersSubject.value;
    const index = current.findIndex(u => u.id === id);

    if (index === -1) {
      return of(false);
    }

    // Désactiver plutôt que supprimer
    const updated: User = {
      ...current[index],
      actif: false,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.usersSubject.next(newList);

    return of(true);
  }

  /**
   * Active/Désactive un utilisateur
   * 
   * @param id - ID de l'utilisateur
   * @param actif - Nouvel état
   * @returns Observable<User | undefined>
   * 
   * TODO API:
   * return this.http.patch<User>(`/api/v1/users/${id}/status`, { actif });
   */
  toggleStatus(id: string, actif: boolean): Observable<User | undefined> {
    return this.update(id, { actif });
  }

  /**
   * Recherche d'utilisateurs par nom, prénom ou email
   * 
   * @param query - Terme de recherche
   * @returns Observable<User[]>
   * 
   * TODO API:
   * return this.http.get<User[]>(`/api/v1/users/search?q=${query}`);
   */
  search(query: string): Observable<User[]> {
    const lowerQuery = query.toLowerCase();
    return this.users$.pipe(
      map(users => users.filter(u =>
        u.nom.toLowerCase().includes(lowerQuery) ||
        u.prenom.toLowerCase().includes(lowerQuery) ||
        u.email.toLowerCase().includes(lowerQuery) ||
        u.matricule?.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Vérifie si un email existe déjà
   * 
   * @param email - Email à vérifier
   * @param excludeId - ID à exclure (pour mise à jour)
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.get<{exists: boolean}>(`/api/v1/users/check-email?email=${email}`).pipe(
   *   map(res => res.exists)
   * );
   */
  emailExists(email: string, excludeId?: string): Observable<boolean> {
    return this.users$.pipe(
      map(users => users.some(u => u.email === email && u.id !== excludeId))
    );
  }
}
