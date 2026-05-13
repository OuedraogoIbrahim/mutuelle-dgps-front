import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { Configuration, UpdateConfigurationDto } from '../models/configuration.models';

@Injectable({
    providedIn: 'root'
})
export class ConfigurationService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/configuration`;

    getConfiguration(): Observable<Configuration> {
        return this.http.get<Configuration>(this.apiUrl);
    }

    updateConfiguration(data: UpdateConfigurationDto): Observable<Configuration> {
        return this.http.put<Configuration>(this.apiUrl, data);
    }
}
