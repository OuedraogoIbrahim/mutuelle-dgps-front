import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

interface User {
  role?: { nom: string };
}

interface AuthState {
  currentUser: User | null;
}

/**
 * Guard pour vÃ©rifier que l'utilisateur a le rÃ´le AGENT_CENTRE
 */
export const agentCentreGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  
  // Get user from localStorage
  const userStr = localStorage.getItem('health_auth_user');
  const user = userStr ? JSON.parse(userStr) : null;
  
  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  if (user.role?.nom === 'AGENT_CENTRE') {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};

