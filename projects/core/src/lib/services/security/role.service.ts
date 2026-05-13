import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Role, CreateRoleDto, UpdateRoleDto } from '../../models/security/user.model';
import { MOCK_ROLES_WITH_PERMISSIONS, MOCK_ROLE_PERMISSIONS } from '../../mock-data/security/roles.mock';
import { MOCK_PERMISSIONS } from '../../mock-data/security/permissions.mock';

/**
 * Service de gestion des Rôles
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
 * - GET    /api/v1/roles                     -> getAll()
 * - GET    /api/v1/roles/:id                 -> getById(id)
 * - POST   /api/v1/roles                     -> create(dto)
 * - PUT    /api/v1/roles/:id                 -> update(id, dto)
 * - DELETE /api/v1/roles/:id                 -> delete(id)
 * - GET    /api/v1/roles/:id/permissions     -> getPermissions(roleId)
 * - POST   /api/v1/roles/:id/permissions     -> assignPermissions(roleId, permissionIds)
 * - DELETE /api/v1/roles/:id/permissions/:permId -> removePermission(roleId, permissionId)
 */
@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private rolesSubject = new BehaviorSubject<Role[]>(MOCK_ROLES_WITH_PERMISSIONS);
  public roles$ = this.rolesSubject.asObservable();

  constructor() {
    // TODO API: Injecter HttpClient
    // constructor(private http: HttpClient) {}
  }

  /**
   * Récupère tous les rôles
   * 
   * @returns Observable<Role[]>
   * 
   * TODO API:
   * return this.http.get<Role[]>('/api/v1/roles');
   */
  getAll(): Observable<Role[]> {
    return this.roles$;
  }

  /**
   * Récupère un rôle par son ID
   * 
   * @param id - ID du rôle
   * @returns Observable<Role | undefined>
   * 
   * TODO API:
   * return this.http.get<Role>(`/api/v1/roles/${id}`);
   */
  getById(id: string): Observable<Role | undefined> {
    return this.roles$.pipe(
      map(roles => roles.find(r => r.id === id))
    );
  }

  /**
   * Récupère les rôles actifs
   * 
   * @returns Observable<Role[]>
   * 
   * TODO API:
   * return this.http.get<Role[]>(`/api/v1/roles?actif=true`);
   */
  getActive(): Observable<Role[]> {
    return this.roles$.pipe(
      map(roles => roles.filter(r => r.actif))
    );
  }

  /**
   * Crée un nouveau rôle
   * 
   * @param dto - Données de création
   * @returns Observable<Role>
   * 
   * TODO API:
   * return this.http.post<Role>('/api/v1/roles', dto);
   */
  create(dto: CreateRoleDto): Observable<Role> {
    const permissions = dto.permissionIds
      ? MOCK_PERMISSIONS.filter(p => dto.permissionIds!.includes(p.id))
      : [];

    const newRole: Role = {
      id: `role-${Date.now()}`,
      nom: dto.nom,
      description: dto.description,
      actif: dto.actif,
      permissions,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.rolesSubject.value;
    this.rolesSubject.next([...current, newRole]);

    return of(newRole);
  }

  /**
   * Met à jour un rôle existant
   * 
   * @param id - ID du rôle
   * @param dto - Données de mise à jour
   * @returns Observable<Role | undefined>
   * 
   * TODO API:
   * return this.http.put<Role>(`/api/v1/roles/${id}`, dto);
   */
  update(id: string, dto: UpdateRoleDto): Observable<Role | undefined> {
    const current = this.rolesSubject.value;
    const index = current.findIndex(r => r.id === id);

    if (index === -1) {
      return of(undefined);
    }

    let permissions = current[index].permissions;
    if (dto.permissionIds) {
      permissions = MOCK_PERMISSIONS.filter(p => dto.permissionIds!.includes(p.id));
    }

    const updated: Role = {
      ...current[index],
      nom: dto.nom ?? current[index].nom,
      description: dto.description ?? current[index].description,
      actif: dto.actif ?? current[index].actif,
      permissions,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.rolesSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime un rôle
   * 
   * @param id - ID du rôle
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.delete<void>(`/api/v1/roles/${id}`).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  delete(id: string): Observable<boolean> {
    const current = this.rolesSubject.value;
    const filtered = current.filter(r => r.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.rolesSubject.next(filtered);
    return of(true);
  }

  /**
   * Récupère les permissions d'un rôle
   * 
   * @param roleId - ID du rôle
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>(`/api/v1/roles/${roleId}/permissions`);
   */
  getPermissions(roleId: string): Observable<any[]> {
    return this.roles$.pipe(
      map(roles => {
        const role = roles.find(r => r.id === roleId);
        return role?.permissions || [];
      })
    );
  }

  /**
   * Assigne des permissions à un rôle
   * 
   * @param roleId - ID du rôle
   * @param permissionIds - IDs des permissions à assigner
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.post<void>(`/api/v1/roles/${roleId}/permissions`, { permissionIds }).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  assignPermissions(roleId: string, permissionIds: string[]): Observable<boolean> {
    const permissions = MOCK_PERMISSIONS.filter(p => permissionIds.includes(p.id));
    return this.update(roleId, { permissionIds }).pipe(
      map(role => !!role)
    );
  }

  /**
   * Retire une permission d'un rôle
   * 
   * @param roleId - ID du rôle
   * @param permissionId - ID de la permission
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.delete<void>(`/api/v1/roles/${roleId}/permissions/${permissionId}`).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  removePermission(roleId: string, permissionId: string): Observable<boolean> {
    return this.roles$.pipe(
      map(roles => {
        const role = roles.find(r => r.id === roleId);
        if (!role || !role.permissions) {
          return false;
        }

        const permissionIds = role.permissions
          .filter(p => p.id !== permissionId)
          .map(p => p.id);

        this.update(roleId, { permissionIds }).subscribe();
        return true;
      })
    );
  }

  /**
   * Recherche de rôles par nom
   * 
   * @param query - Terme de recherche
   * @returns Observable<Role[]>
   * 
   * TODO API:
   * return this.http.get<Role[]>(`/api/v1/roles/search?q=${query}`);
   */
  search(query: string): Observable<Role[]> {
    const lowerQuery = query.toLowerCase();
    return this.roles$.pipe(
      map(roles => roles.filter(r =>
        r.nom.toLowerCase().includes(lowerQuery) ||
        r.description?.toLowerCase().includes(lowerQuery)
      ))
    );
  }
}
