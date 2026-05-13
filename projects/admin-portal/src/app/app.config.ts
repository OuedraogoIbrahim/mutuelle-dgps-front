import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './interceptors/auth.interceptor';
import { sessionExpirationInterceptor } from '@mutuelle/core';
import { API_CONFIG } from 'ui-kit';
import { API_BASE_URL } from './config/api.config';
import { environment } from '../environments/environment';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions()
    ),
    provideHttpClient(withInterceptors([sessionExpirationInterceptor, authInterceptor])),
    {
      provide: API_BASE_URL,
      useValue: environment.apiUrl
    },
    {
      provide: API_CONFIG,
      useValue: {
        apiUrl: environment.apiUrl
      }
    }
  ]
};
