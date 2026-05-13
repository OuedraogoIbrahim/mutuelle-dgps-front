import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ActualiteAdmin, ActualiteAdminPageResponse, RejetActualiteRequest, ValidationActualiteRequest, StatutActualite } from '../models/actualite-admin.model';

@Injectable({
  providedIn: 'root'
})
export class ActualiteAdminService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/admin/actualites`;

  getActualites(
    page: number = 0,
    size: number = 10,
    statut?: StatutActualite,
    mutuelleId?: string,
    typeSoumettant?: string
  ): Observable<ActualiteAdminPageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (statut) {
      params = params.set('statut', statut);
    }

    if (mutuelleId) {
      params = params.set('mutuelleId', mutuelleId);
    }

    if (typeSoumettant) {
      params = params.set('typeSoumettant', typeSoumettant);
    }

    return this.http.get<ActualiteAdminPageResponse>(this.baseUrl, { params }).pipe(
      tap(response => {
        if (response.content && response.content.length > 0) {
        }
      })
    );
  }

  getActualiteById(id: string): Observable<ActualiteAdmin> {
    return this.http.get<ActualiteAdmin>(`${this.baseUrl}/${id}`);
  }

  valider(id: string, dateValidite: string): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/valider`, { dateValidite });
  }

  rejeter(id: string, request: RejetActualiteRequest): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/rejeter`, request);
  }

  archiver(id: string): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/archiver`, {});
  }

  supprimer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  createActualite(formData: FormData): Observable<ActualiteAdmin> {
    return this.http.post<ActualiteAdmin>(this.baseUrl, formData);
  }

  updateActualite(id: string, data: { titre: string; description: string }): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/modifier`, data);
  }

  updateActualiteImage(id: string, formData: FormData): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/modifier/image`, formData);
  }

  modifierDateValidite(id: string, dateValidite: string): Observable<ActualiteAdmin> {
    return this.http.put<ActualiteAdmin>(`${this.baseUrl}/${id}/date-validite`, { dateValidite });
  }
}

