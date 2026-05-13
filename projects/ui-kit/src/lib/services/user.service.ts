import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';
import { UserDto, Page } from '../models/user.models';
import { UserService as CoreUserService } from '../../../../../projects/core/src/public-api';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private coreUserService = inject(CoreUserService);

    getUsers(page: number = 0, size: number = 20): Observable<Page<UserDto>> {
        return this.coreUserService.getAll().pipe(
            map(users => this.mapToUserDtoPage(users, page, size))
        );
    }

    searchUsers(query: string, page: number = 0, size: number = 20): Observable<Page<UserDto>> {
        return this.coreUserService.search(query).pipe(
            map(users => this.mapToUserDtoPage(users, page, size))
        );
    }

    getUserById(id: string): Observable<UserDto> {
        return this.coreUserService.getById(id).pipe(
            map(user => this.mapToUserDto(user!))
        );
    }

    getCurrentUser(): Observable<UserDto> {
        // Retourner le premier utilisateur actif pour la démo
        return this.coreUserService.getActive().pipe(
            map(users => this.mapToUserDto(users[0]))
        );
    }

    createUser(user: UserDto): Observable<UserDto> {
        const createDto = {
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            actif: user.actif ?? true,
            roleId: user.roles?.[0]?.id || '',
            mutuelleId: user.mutuelleId,
            matricule: user.matricule
        };
        return this.coreUserService.create(createDto).pipe(
            map(user => this.mapToUserDto(user))
        );
    }

    updateUser(id: string, user: UserDto): Observable<UserDto> {
        const updateDto = {
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            actif: user.actif,
            roleId: user.roles?.[0]?.id,
            mutuelleId: user.mutuelleId,
            matricule: user.matricule
        };
        return this.coreUserService.update(id, updateDto).pipe(
            map(user => this.mapToUserDto(user!))
        );
    }

    deactivateUser(id: string): Observable<void> {
        return this.coreUserService.toggleStatus(id, false).pipe(
            map(() => undefined)
        );
    }

    activateUser(id: string): Observable<void> {
        return this.coreUserService.toggleStatus(id, true).pipe(
            map(() => undefined)
        );
    }

    syncUserFromKeycloak(id: string): Observable<void> {
        return of(undefined);
    }

    resetPassword(id: string): Observable<void> {
        return of(undefined);
    }

    private mapToUserDto(user: any): UserDto {
        return {
            id: user.id,
            keycloakUserId: user.keycloakUserId,
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            actif: user.actif,
            mutuelleId: user.mutuelleId,
            matricule: user.matricule,
            roles: user.role ? [{
                id: user.role.id,
                code: user.role.nom as any,
                libelle: user.role.nom,
                description: user.role.description,
                actif: user.role.actif
            }] : []
        };
    }

    private mapToUserDtoPage(users: any[], page: number, size: number): Page<UserDto> {
        const start = page * size;
        const end = start + size;
        const paginatedUsers = users.slice(start, end);
        
        return {
            content: paginatedUsers.map(u => this.mapToUserDto(u)),
            totalElements: users.length,
            totalPages: Math.ceil(users.length / size),
            size: size,
            number: page,
            first: page === 0,
            last: page >= Math.ceil(users.length / size) - 1
        };
    }
}
