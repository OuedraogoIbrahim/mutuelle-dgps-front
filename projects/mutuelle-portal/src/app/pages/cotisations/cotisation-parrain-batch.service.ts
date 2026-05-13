import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { CotisationParrainBatchRequest, CotisationParrainBatchResponse } from './cotisation-parrain-batch.models';

@Injectable({
  providedIn: 'root'
})
export class CotisationParrainBatchService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/cotisations`;
  }

  enregistrerCotisationsParrainBatch(request: CotisationParrainBatchRequest): Observable<CotisationParrainBatchResponse> {
    return this.http.post<CotisationParrainBatchResponse>(`${this.baseUrl}/parrain/batch`, request);
  }
}
