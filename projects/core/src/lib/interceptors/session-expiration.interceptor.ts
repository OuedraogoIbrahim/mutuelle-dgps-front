import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Intercepteur pour vérifier l'expiration de la session avant chaque requête HTTP
 * Vérifie si le token est expiré via le champ expiresAt stocké lors de la connexion
 * Si expiré ou absent, redirige vers la page de connexion et nettoie le storage
 */
export const sessionExpirationInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  
  // Exclure les endpoints de login et refresh de la vérification
  const isAuthEndpoint = req.url.includes('/auth/login') || 
                          req.url.includes('/auth/refresh') ||
                          req.url.includes('/auth/admin/login') ||
                          req.url.includes('/auth/mutuelle/login') ||
                          req.url.includes('/auth/cotems/login') ||
                          req.url.includes('/auth/structure/login') ||
                          req.url.includes('/auth/centre/login');
  
  // Si c'est un endpoint d'authentification, laisser passer
  if (isAuthEndpoint) {
    return next(req);
  }
  
  // Vérifier l'expiration de la session
  const expiresAt = localStorage.getItem('expiresAt');
  
  // Si la clé expiresAt n'existe pas OU si la date est dépassée
  if (!expiresAt || isSessionExpired(expiresAt)) {
    // Nettoyer complètement le storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Rediriger vers la page de connexion
    router.navigate(['/login']);
    
    // Bloquer la requête (retourner une erreur)
    throw new Error('Session expirée');
  }
  
  // Continuer avec la requête si la session est valide
  return next(req);
};

/**
 * Vérifie si la session est expirée
 * @param expiresAt Date d'expiration au format ISO 8601 (ex: 2026-02-23T18:30:00+01:00)
 * @returns true si la session est expirée, false sinon
 */
function isSessionExpired(expiresAt: string): boolean {
  try {
    const expirationDate = new Date(expiresAt);
    const now = new Date();
    return now >= expirationDate;
  } catch (error) {
    // Si le format de date est invalide, considérer comme expiré
    console.error('Format de date expiresAt invalide:', error);
    return true;
  }
}
