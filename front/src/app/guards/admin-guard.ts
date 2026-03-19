import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from '../services/login/login-service';

export const adminGuard = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);

  const user = loginService.user();
  if (user && user.role === 'ADMIN') {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
