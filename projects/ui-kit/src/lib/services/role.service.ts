import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';
import { RoleDto, Page } from '../models/user.models';
import { RoleService as CoreRoleService } from '../../../../../projects/core/src/public-api';

@Injectable({
    providedIn: 'root'
})
export class RoleService {
    private coreRoleService = inject(CoreRoleService);

    getRoles(page: number = 0, size: number = 20): Observable<Page<RoleDto>> {
        return this.coreRoleService.getAll().pipe(
            map(roles => this.mapToRoleDtoPage(roles, page, size))
        );
    }

    getRoleById(id: string): Observable<RoleDto> {
        return this.coreRoleService.getById(id).pipe(
            map(role => this.mapToRoleDto(role!))
        );
    }

    createRole(role: RoleDto): Observable<RoleDto> {
        const createDto = {
            nom: role.libelle,
            description: role.description,
            actif: role.actif ?? true,
            permissionIds: []
        };
        return this.coreRoleService.create(createDto).pipe(
            map(role => this.mapToRoleDto(role))
        );
    }

    updateRole(id: string, role: RoleDto): Observable<RoleDto> {
        const updateDto = {
            nom: role.libelle,
            description: role.description,
            actif: role.actif
        };
        return this.coreRoleService.update(id, updateDto).pipe(
            map(role => this.mapToRoleDto(role!))
        );
    }

    deleteRole(id: string): Observable<void> {
        return this.coreRoleService.delete(id).pipe(
            map(() => undefined)
        );
    }

    addPermissionToRole(roleId: string, permissionId: string): Observable<void> {
        return this.coreRoleService.getPermissions(roleId).pipe(
            map((permissions: any) => {
                const currentIds = permissions.map((p: any) => p.id);
                if (!currentIds.includes(permissionId)) {
                    const newIds = [...currentIds, permissionId];
                    this.coreRoleService.assignPermissions(roleId, newIds).subscribe();
                }
                return undefined;
            })
        );
    }

    removePermissionFromRole(roleId: string, permissionId: string): Observable<void> {
        return this.coreRoleService.getPermissions(roleId).pipe(
            map((permissions: any) => {
                const currentIds = permissions.map((p: any) => p.id).filter((id: string) => id !== permissionId);
                this.coreRoleService.assignPermissions(roleId, currentIds).subscribe();
                return undefined;
            })
        );
    }

    assignRoleToUser(roleId: string, userId: string): Observable<void> {
        return of(undefined);
    }

    removeRoleFromUser(roleId: string, userId: string): Observable<void> {
        return of(undefined);
    }

    private mapToRoleDto(role: any): RoleDto {
        return {
            id: role.id,
            code: role.nom as any,
            libelle: role.nom,
            description: role.description,
            actif: role.actif,
            permissions: role.permissions || []
        };
    }

    private mapToRoleDtoPage(roles: any[], page: number, size: number): Page<RoleDto> {
        const start = page * size;
        const end = start + size;
        const paginatedRoles = roles.slice(start, end);
        
        return {
            content: paginatedRoles.map(r => this.mapToRoleDto(r)),
            totalElements: roles.length,
            totalPages: Math.ceil(roles.length / size),
            size: size,
            number: page,
            first: page === 0,
            last: page >= Math.ceil(roles.length / size) - 1
        };
    }
}
