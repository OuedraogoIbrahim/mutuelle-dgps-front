import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Guard pour vérifier que l'utilisateur est UNION
 * Utilisé pour protéger les routes spécifiques à l'union
 */
export const unionGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.getCurrentUser();
  
  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  // Vérifier si l'utilisateur est UNION
  if (user.role && user.role.nom === 'UTILISATEUR_UNION') {
    return true;
  }

  // Accès refusé, rediriger vers le dashboard
  router.navigate(['/dashboard']);
  return false;
};
