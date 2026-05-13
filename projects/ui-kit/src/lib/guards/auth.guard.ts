import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    // ⚠️ MODE DÉVELOPPEMENT : Authentification désactivée temporairement
    // TODO: Réactiver l'authentification en production
    return true;
    
    /* Code original commenté - à réactiver
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isLoggedIn()) {
        return true;
    }

    // Redirect to login page
    return router.createUrlTree(['/login']);
    */
};
