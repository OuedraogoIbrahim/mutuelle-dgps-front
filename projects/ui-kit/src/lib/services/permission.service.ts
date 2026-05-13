import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PermissionDto, Page } from '../models/user.models';
import { API_CONFIG } from '../config/api-config.token';

@Injectable({
    providedIn: 'root'
})
export class PermissionService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = this.config.apiUrl;


    getPermissions(page: number = 0, size: number = 50): Observable<Page<PermissionDto>> {
        return this.http.get<Page<PermissionDto>>(`${this.apiUrl}/permissions?page=${page}&size=${size}`);
    }

    getPermissionById(id: string): Observable<PermissionDto> {
        return this.http.get<PermissionDto>(`${this.apiUrl}/permissions/${id}`);
    }

    createPermission(permission: PermissionDto): Observable<PermissionDto> {
        return this.http.post<PermissionDto>(`${this.apiUrl}/permissions`, permission);
    }

    updatePermission(id: string, permission: PermissionDto): Observable<PermissionDto> {
        return this.http.put<PermissionDto>(`${this.apiUrl}/permissions/${id}`, permission);
    }

    deletePermission(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/permissions/${id}`);
    }
}
