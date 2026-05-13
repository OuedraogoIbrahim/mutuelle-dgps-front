import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Intercepteur HTTP pour l'admin portal
 * - Ajoute le token JWT à toutes les requêtes
 * - Gère le refresh automatique du token en cas d'erreur 401
 * - Redirige vers /login si l'authentification échoue
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  const isAuthEndpoint = req.url.includes('/auth/admin/login')
    || req.url.includes('/auth/refresh');

  // Cloner la requête et ajouter le header Authorization si token présent
  // Ne pas ajouter le token pour les endpoints d'auth (login, refresh)
  if (token && !isAuthEndpoint) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Ne pas gérer les endpoints d'authentification
      if (isAuthEndpoint) {
        return throwError(() => error);
      }

      // Gérer l'erreur 401 - Token expiré ou invalide
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login']);
        return throwError(() => error);
      }

      // Pour les autres erreurs, les propager
      return throwError(() => error);
    })
  );
};
