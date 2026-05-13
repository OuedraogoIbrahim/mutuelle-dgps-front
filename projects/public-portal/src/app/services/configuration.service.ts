import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_CONFIG } from 'ui-kit';

export interface Configuration {
  cle: string;
  valeur: string;
  estModifiable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConfigurationData {
  adresse: string | null;
  email: string | null;
  telephone: string | null;
  facebook: string | null;
  twitter: string | null;
  linkedin: string | null;
  nom_application: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ConfigurationService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private baseUrl = `${this.config.apiUrl.replace('/api/v1', '')}/api/public/configurations`;

  constructor() {}

  getConfigurations(): Observable<Configuration[]> {
    return this.http.get<Configuration[]>(this.baseUrl);
  }

  getConfigurationData(): Observable<ConfigurationData> {
    return this.getConfigurations().pipe(
      map(configs => {
        const configMap = configs.reduce((acc, config) => {
          acc[config.cle] = config.valeur;
          return acc;
        }, {} as Record<string, string>);

        return {
          adresse: configMap['adresse'] || null,
          email: configMap['email'] || null,
          telephone: configMap['telephone'] || null,
          facebook: configMap['facebook'] || null,
          twitter: configMap['twitter'] || null,
          linkedin: configMap['linkedin'] || null,
          nom_application: configMap['nom_application'] || null
        };
      })
    );
  }
}
