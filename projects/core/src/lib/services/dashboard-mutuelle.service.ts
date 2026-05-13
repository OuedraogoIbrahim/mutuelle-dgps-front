import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardMutuelle } from '../models/dashboard-mutuelle.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root'
})
export class DashboardMutuelleService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  private baseUrl = `${this.apiConfig.apiUrl}/mutuelles/dashboard`;

  getDashboardStats(): Observable<DashboardMutuelle> {
    return this.http.get<DashboardMutuelle>(this.baseUrl);
  }
}
