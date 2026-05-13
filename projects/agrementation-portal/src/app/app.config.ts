import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor, API_CONFIG } from 'ui-kit';
import { sessionExpirationInterceptor } from '@mutuelle/core';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions()
    ),
    provideHttpClient(
      withFetch(),
      withInterceptors([sessionExpirationInterceptor, authInterceptor])
    ),
    {
      provide: API_CONFIG,
      useValue: {
        apiUrl: environment.apiUrl
      }
    }
  ]
};
