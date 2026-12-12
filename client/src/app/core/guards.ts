import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from './models';
import { authStore } from '../store/auth.store';

export function roleGuard(requiredRole: Role): CanActivateFn {
  return async () => {
    const router = inject(Router);
    await authStore.getState().hydrate();
    const { role } = authStore.getState();

    if (role === requiredRole) {
      return true;
    }

    if (requiredRole === 'restaurant') {
      return router.createUrlTree(['/restaurant/login']);
    }

    return router.createUrlTree(['/login']);
  };
}

export const guestGuard: CanActivateFn = async () => {
  const router = inject(Router);
  await authStore.getState().hydrate();
  const { role } = authStore.getState();

  if (role === 'user') {
    return router.createUrlTree(['/app']);
  }
  if (role === 'restaurant') {
    return router.createUrlTree(['/restaurant/dashboard']);
  }
  return true;
};
