import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { CotisationBatchRequest, CotisationBatchResponse } from './cotisation-batch.models';

@Injectable({
  providedIn: 'root'
})
export class CotisationBatchService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/cotisations`;
  }

  enregistrerCotisationsBatch(request: CotisationBatchRequest): Observable<CotisationBatchResponse> {
    return this.http.post<CotisationBatchResponse>(`${this.baseUrl}/batch`, request);
  }
}
