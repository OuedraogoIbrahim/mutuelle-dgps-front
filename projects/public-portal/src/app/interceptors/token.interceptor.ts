import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // RÃ©cupÃ©rer le token depuis localStorage
    const token = localStorage.getItem('public_auth_token');

    // Si un token existe ET qu'il est expirÃ©, rediriger vers login
    // Mais si pas de token du tout, on laisse l'utilisateur accÃ©der aux pages publiques
    if (token && authService.isTokenExpired()) {
        
        // Supprimer les donnÃ©es locales
        clearLocalStorage();
        authService.clearSession();
        
        // Rediriger vers login
        router.navigate(['/login']);
        
        return throwError(() => new Error('Token expirÃ©. Veuillez vous reconnecter.'));
    }

    // VÃ©rifier si c'est une requÃªte d'authentification
    const isAuthEndpoint = req.url.includes('/auth/login') 
        || req.url.includes('/auth/refresh');

    // Ajouter le token Bearer Ã  toutes les requÃªtes sauf les endpoints d'auth
    if (token && !isAuthEndpoint) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
    }

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {

            // Si erreur 401 (Unauthorized - token expirÃ© ou invalide)
            if (error.status === 401) {
                
                // Supprimer d'abord les donnÃ©es locales
                clearLocalStorage();
                
                // Mettre Ã  jour l'Ã©tat du service
                authService.clearSession();
                
                // Rediriger vers la page de login
                router.navigate(['/login'], {
                    queryParams: { returnUrl: router.routerState.snapshot.url }
                });

                return throwError(() => new Error('Session expirÃ©e. Veuillez vous reconnecter.'));
            }

            return throwError(() => error);
        })
    );
};

function clearLocalStorage(): void {
    localStorage.removeItem('public_auth_token');
    localStorage.removeItem('public_auth_refresh_token');
    localStorage.removeItem('public_auth_user');
    localStorage.removeItem('public_auth_type');
    localStorage.removeItem('expiresAt');
}

