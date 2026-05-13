import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth';

/**
 * Guard pour protéger la route de login
 * Redirige vers le dashboard si l'utilisateur est déjà connecté
 */
export const loginGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
        return true;
    }

    // Si l'utilisateur est déjà connecté, rediriger vers le dashboard
    return router.createUrlTree(['/dashboard']);
};
