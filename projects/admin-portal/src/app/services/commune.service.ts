import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Commune, CreateCommuneDto, UpdateCommuneDto, PagedResponse } from '../models/commune.models';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class CommuneService {
  private http = inject(HttpClient);
  private readonly API_URL = inject(API_BASE_URL);

  getAllCommunes(page: number = 0, size: number = 10, search: string = ''): Observable<PagedResponse<Commune>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<PagedResponse<Commune>>(`${this.API_URL}/communes`, { params });
  }

  getCommuneById(id: string): Observable<Commune> {
    return this.http.get<Commune>(`${this.API_URL}/communes/${id}`);
  }

  createCommune(dto: CreateCommuneDto): Observable<Commune> {
    return this.http.post<Commune>(`${this.API_URL}/communes`, dto);
  }

  updateCommune(id: string, dto: UpdateCommuneDto): Observable<Commune> {
    return this.http.put<Commune>(`${this.API_URL}/communes/${id}`, dto);
  }

  deleteCommune(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/communes/${id}`);
  }

  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.API_URL}/communes/export/excel`, {
      responseType: 'blob'
    });
  }

  importExcel(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.API_URL}/communes/import/excel`, formData);
  }
}
