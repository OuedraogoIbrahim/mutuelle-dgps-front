import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Role, CreateRoleDto, UpdateRoleDto } from '../models/role.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly API_URL = inject(API_BASE_URL);
  private http = inject(HttpClient);

  /**
   * Récupérer tous les rôles
   */
  getAllRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.API_URL}/roles`);
  }

  /**
   * Récupérer un rôle par ID
   */
  getRoleById(id: string): Observable<Role> {
    return this.http.get<Role>(`${this.API_URL}/roles/${id}`);
  }

  /**
   * Créer un nouveau rôle
   */
  createRole(dto: CreateRoleDto): Observable<Role> {
    return this.http.post<Role>(`${this.API_URL}/roles`, dto);
  }

  /**
   * Mettre à jour un rôle
   */
  updateRole(id: string, dto: UpdateRoleDto): Observable<Role> {
    return this.http.put<Role>(`${this.API_URL}/roles/${id}`, dto);
  }

  /**
   * Supprimer un rôle
   */
  deleteRole(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/roles/${id}`);
  }

  /**
   * Activer/Désactiver un rôle
   */
  toggleRoleStatus(id: string, actif: boolean): Observable<Role> {
    return this.http.put<Role>(`${this.API_URL}/roles/${id}/statut`, { actif });
  }
}
