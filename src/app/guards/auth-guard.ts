import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service/auth-service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return router.createUrlTree(['/home']);
  }
  return true;
};

export const pendingActivationGuard: CanActivateFn = () => {
  const router = inject(Router);
  const pendingEmail = localStorage.getItem('pendingActivationEmail');

  if (pendingEmail) {
    return true;
  }
  return router.createUrlTree(['/register']);
};
