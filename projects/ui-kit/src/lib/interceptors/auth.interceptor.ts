import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    
    // Get token from localStorage - support multiple portal tokens
    const token = localStorage.getItem('auth_token') 
        || localStorage.getItem('health_auth_token')
        || localStorage.getItem('agrement_auth_token');

    const isAuthEndpoint = req.url.includes('/auth/login')
        || req.url.includes('/auth/admin/login')
        || req.url.includes('/auth/mutuelle/login')
        || req.url.includes('/auth/centre/login')
        || req.url.includes('/auth/cotems/login')
        || req.url.includes('/auth/refresh');

    // Add Authorization header if token exists and not an auth endpoint
    if (token && !isAuthEndpoint) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
    }

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // Handle 401 Unauthorized - redirect to login
            if (error.status === 401 && !isAuthEndpoint) {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('auth_refresh_token');
                localStorage.removeItem('auth_user');
                localStorage.removeItem('health_auth_token');
                localStorage.removeItem('health_auth_refresh_token');
                localStorage.removeItem('health_auth_user');
                localStorage.removeItem('agrement_auth_token');
                localStorage.removeItem('agrement_auth_refresh_token');
                localStorage.removeItem('agrement_auth_user');
                router.navigate(['/login']);
            }

            return throwError(() => error);
        })
    );
};
