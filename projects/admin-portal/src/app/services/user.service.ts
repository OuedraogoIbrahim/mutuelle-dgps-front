import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User, CreateUserDto, UpdateUserDto } from '../models/user.models';
import { API_BASE_URL } from '../config/api.config';

export interface UserFilters {
  nom?: string;
  prenom?: string;
  email?: string;
  statut?: string;
  role?: string;
  page?: number;
  size?: number;
}

export interface PagedUsers {
  content: User[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);
    private readonly API_URL = inject(API_BASE_URL);

    getAllUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.API_URL}/users`);
    }

    getUsersWithFilters(filters?: UserFilters): Observable<PagedUsers> {
        let params = new HttpParams();

        if (filters) {
            if (filters.nom) {
                params = params.set('nom', filters.nom);
            }
            if (filters.prenom) {
                params = params.set('prenom', filters.prenom);
            }
            if (filters.email) {
                params = params.set('email', filters.email);
            }
            if (filters.statut) {
                params = params.set('statut', filters.statut);
            }
            if (filters.role) {
                params = params.set('role', filters.role);
            }
            if (filters.page !== undefined) {
                params = params.set('page', filters.page.toString());
            }
            if (filters.size !== undefined) {
                params = params.set('size', filters.size.toString());
            }
        }

        return this.http.get<PagedUsers>(`${this.API_URL}/users`, { params }).pipe(
            tap((response) => {
                if (response.page) {
                    if (filters && (filters.nom || filters.prenom || filters.statut || filters.role)) {
                    }
                }
            })
        );
    }

    getUserById(id: string): Observable<User> {
        return this.http.get<User>(`${this.API_URL}/users/${id}`);
    }

    createUser(dto: CreateUserDto): Observable<User> {
        return this.http.post<User>(`${this.API_URL}/users`, dto);
    }

    updateUser(id: string, dto: UpdateUserDto): Observable<User> {
        return this.http.put<User>(`${this.API_URL}/users/${id}`, dto);
    }

    deleteUser(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/users/${id}`);
    }

    toggleUserStatus(id: string, statut: boolean): Observable<User> {
        return this.http.put<User>(`${this.API_URL}/users/${id}/statut`, {});
    }

    resetPassword(id: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/users/${id}/reset-password`, {});
    }
}

