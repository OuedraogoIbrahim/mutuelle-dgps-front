import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ParametreMutuelle, UpdateParametreMutuelleRequest } from '../models/parametre-mutuelle.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root'
})
export class ParametreMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/mutuelles/parametres`;

  getParametres(): Observable<ParametreMutuelle> {
    return this.http.get<ParametreMutuelle>(this.baseUrl);
  }

  updateParametres(data: UpdateParametreMutuelleRequest): Observable<ParametreMutuelle> {
    return this.http.put<ParametreMutuelle>(this.baseUrl, data);
  }
}
