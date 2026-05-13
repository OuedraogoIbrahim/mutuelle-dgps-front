import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, of } from 'rxjs';
import { Permission, CreatePermissionDto, UpdatePermissionDto } from '../../models/security/user.model';
import { MOCK_PERMISSIONS } from '../../mock-data/security/permissions.mock';

/**
 * Service de gestion des Permissions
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
 * - GET    /api/v1/permissions           -> getAll()
 * - GET    /api/v1/permissions/:id       -> getById(id)
 * - POST   /api/v1/permissions           -> create(dto)
 * - PUT    /api/v1/permissions/:id       -> update(id, dto)
 * - DELETE /api/v1/permissions/:id       -> delete(id)
 * - GET    /api/v1/permissions/module/:module -> getByModule(module)
 */
@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private permissionsSubject = new BehaviorSubject<Permission[]>(MOCK_PERMISSIONS);
  public permissions$ = this.permissionsSubject.asObservable();

  constructor() {
    // TODO API: Injecter HttpClient
    // constructor(private http: HttpClient) {}
  }

  /**
   * Récupère toutes les permissions
   * 
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>('/api/v1/permissions');
   */
  getAll(): Observable<Permission[]> {
    return this.permissions$;
  }

  /**
   * Récupère une permission par son ID
   * 
   * @param id - ID de la permission
   * @returns Observable<Permission | undefined>
   * 
   * TODO API:
   * return this.http.get<Permission>(`/api/v1/permissions/${id}`);
   */
  getById(id: string): Observable<Permission | undefined> {
    return this.permissions$.pipe(
      map(permissions => permissions.find(p => p.id === id))
    );
  }

  /**
   * Récupère les permissions par module
   * 
   * @param module - Nom du module
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>(`/api/v1/permissions/module/${module}`);
   */
  getByModule(module: string): Observable<Permission[]> {
    return this.permissions$.pipe(
      map(permissions => permissions.filter(p => p.module === module))
    );
  }

  /**
   * Récupère les permissions par action
   * 
   * @param action - Type d'action
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>(`/api/v1/permissions?action=${action}`);
   */
  getByAction(action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE'): Observable<Permission[]> {
    return this.permissions$.pipe(
      map(permissions => permissions.filter(p => p.action === action))
    );
  }

  /**
   * Récupère les permissions actives
   * 
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>(`/api/v1/permissions?actif=true`);
   */
  getActive(): Observable<Permission[]> {
    return this.permissions$.pipe(
      map(permissions => permissions.filter(p => p.actif))
    );
  }

  /**
   * Récupère les permissions groupées par module
   * 
   * @returns Observable<Map<string, Permission[]>>
   */
  getGroupedByModule(): Observable<Map<string, Permission[]>> {
    return this.permissions$.pipe(
      map(permissions => {
        const grouped = new Map<string, Permission[]>();
        permissions.forEach(permission => {
          if (!grouped.has(permission.module)) {
            grouped.set(permission.module, []);
          }
          grouped.get(permission.module)!.push(permission);
        });
        return grouped;
      })
    );
  }

  /**
   * Crée une nouvelle permission
   * 
   * @param dto - Données de création
   * @returns Observable<Permission>
   * 
   * TODO API:
   * return this.http.post<Permission>('/api/v1/permissions', dto);
   */
  create(dto: CreatePermissionDto): Observable<Permission> {
    const newPermission: Permission = {
      id: `perm-${Date.now()}`,
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const current = this.permissionsSubject.value;
    this.permissionsSubject.next([...current, newPermission]);

    return of(newPermission);
  }

  /**
   * Met à jour une permission existante
   * 
   * @param id - ID de la permission
   * @param dto - Données de mise à jour
   * @returns Observable<Permission | undefined>
   * 
   * TODO API:
   * return this.http.put<Permission>(`/api/v1/permissions/${id}`, dto);
   */
  update(id: string, dto: UpdatePermissionDto): Observable<Permission | undefined> {
    const current = this.permissionsSubject.value;
    const index = current.findIndex(p => p.id === id);

    if (index === -1) {
      return of(undefined);
    }

    const updated: Permission = {
      ...current[index],
      ...dto,
      updatedAt: new Date(),
    };

    const newList = [...current];
    newList[index] = updated;
    this.permissionsSubject.next(newList);

    return of(updated);
  }

  /**
   * Supprime une permission
   * 
   * @param id - ID de la permission
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.delete<void>(`/api/v1/permissions/${id}`).pipe(
   *   map(() => true),
   *   catchError(() => of(false))
   * );
   */
  delete(id: string): Observable<boolean> {
    const current = this.permissionsSubject.value;
    const filtered = current.filter(p => p.id !== id);

    if (filtered.length === current.length) {
      return of(false);
    }

    this.permissionsSubject.next(filtered);
    return of(true);
  }

  /**
   * Recherche de permissions par code ou libellé
   * 
   * @param query - Terme de recherche
   * @returns Observable<Permission[]>
   * 
   * TODO API:
   * return this.http.get<Permission[]>(`/api/v1/permissions/search?q=${query}`);
   */
  search(query: string): Observable<Permission[]> {
    const lowerQuery = query.toLowerCase();
    return this.permissions$.pipe(
      map(permissions => permissions.filter(p =>
        p.code.toLowerCase().includes(lowerQuery) ||
        p.libelle.toLowerCase().includes(lowerQuery) ||
        p.description?.toLowerCase().includes(lowerQuery) ||
        p.module.toLowerCase().includes(lowerQuery)
      ))
    );
  }

  /**
   * Vérifie si un code de permission existe déjà
   * 
   * @param code - Code à vérifier
   * @param excludeId - ID à exclure (pour mise à jour)
   * @returns Observable<boolean>
   * 
   * TODO API:
   * return this.http.get<{exists: boolean}>(`/api/v1/permissions/check-code?code=${code}`).pipe(
   *   map(res => res.exists)
   * );
   */
  codeExists(code: string, excludeId?: string): Observable<boolean> {
    return this.permissions$.pipe(
      map(permissions => permissions.some(p => p.code === code && p.id !== excludeId))
    );
  }
}
