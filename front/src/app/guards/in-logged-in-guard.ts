import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {LoginService} from '../services/login/login-service';
import {catchError, map, of} from 'rxjs';

export const inLoggedInGuard: CanActivateFn = (route, state) => {

  const loginService = inject(LoginService);
  const router = inject(Router);

  if(loginService.client() === undefined){
    return loginService.getClients().pipe(
      map(_ => true),
      catchError(_ => {
        router.navigate(['login']);
        return of(false);
      })
    );
  }

  if(loginService.client() === null){
    router.navigate(['login']);
    return false;
  }

  return true;
};
