import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  StructureAccompagnement,
  CreateStructureAccompagnementDto,
  UpdateStructureAccompagnementDto,
  PagedResponse
} from '../models/structure-accompagnement.models';
import { environment } from '@env/environment';

const API_BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root'
})
export class StructureAccompagnementService {
  private http = inject(HttpClient);

  getStructures(page: number = 0, size: number = 10): Observable<PagedResponse<StructureAccompagnement>> {
    return this.http.get<PagedResponse<StructureAccompagnement>>(
      `${API_BASE_URL}/structures-accompagnement?page=${page}&size=${size}`
    ).pipe(
      tap(response => console.log('Response:', response))
    );
  }

  getAllStructures(): Observable<StructureAccompagnement[]> {
    return this.http.get<StructureAccompagnement[]>(
      `${API_BASE_URL}/structures-accompagnement/all`
    ).pipe(
      tap(structures => console.log('Response:', structures))
    );
  }

  getStructureById(id: string): Observable<StructureAccompagnement> {
    return this.http.get<StructureAccompagnement>(
      `${API_BASE_URL}/structures-accompagnement/${id}`
    ).pipe(
      tap(structure => console.log('Response:', structure))
    );
  }

  createStructure(dto: CreateStructureAccompagnementDto): Observable<StructureAccompagnement> {
    return this.http.post<StructureAccompagnement>(
      `${API_BASE_URL}/structures-accompagnement`,
      dto
    ).pipe(
      tap(structure => console.log('Response:', structure))
    );
  }

  updateStructure(id: string, dto: UpdateStructureAccompagnementDto): Observable<StructureAccompagnement> {
    return this.http.put<StructureAccompagnement>(
      `${API_BASE_URL}/structures-accompagnement/${id}`,
      dto
    ).pipe(
      tap(structure => console.log('Response:', structure))
    );
  }

  toggleStatut(id: string): Observable<StructureAccompagnement> {
    return this.http.put<StructureAccompagnement>(
      `${API_BASE_URL}/structures-accompagnement/${id}/toggle-statut`,
      {}
    ).pipe(
      tap(structure => console.log('Response:', structure))
    );
  }
}

