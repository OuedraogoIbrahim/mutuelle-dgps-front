import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Guard pour vérifier que l'utilisateur est une organisation
 * (Union, Fédération ou Structure d'Appui)
 * Utilisé pour protéger les routes de gestion des actualités des organisations
 */
export const organisationGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.getCurrentUser();

  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  // Vérifier si l'utilisateur est une organisation
  const userRole = user.role?.nom || '';
  const organisationRoles = [
    'UTILISATEUR_UNION',
    'UTILISATEUR_FEDERATION',
    'UTILISATEUR_STRUCTURE_APPUI'
  ];

  if (organisationRoles.includes(userRole)) {
    return true;
  }

  // Accès refusé, rediriger vers le dashboard
  router.navigate(['/dashboard']);
  return false;
};
