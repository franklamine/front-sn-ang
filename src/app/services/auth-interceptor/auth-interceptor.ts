import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth-service/auth-service';
import { catchError, finalize, map, Observable, shareReplay, switchMap, throwError } from 'rxjs';

// Partagé entre toutes les requêtes
// let refreshRequest$: ReturnType<AuthService['refreshAccessToken']> | null = null;
let refreshRequest$: Observable<string> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const accessToken = authService.accessToken();

  // Ne pas renouveler le token sur les routes d'authentification
  if (req.url.includes('/login') || req.url.includes('/refresh-token')) {
    return next(req);
  }

  // Ajouter le token à la requête s'il existe
  const clonedRequest = accessToken
    ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
    : req;

  return next(clonedRequest).pipe(
    catchError((error) => {
      // Si ce n'est pas une erreur 401 ou s'il n'y a pas de token
      if ((error.status !== 401 && error.status !== 403) || !accessToken) {
        return throwError(() => error);
      }

      // Créer le renouvellement uniquement s'il n'en existe pas déjà un
      if (!refreshRequest$) {
        refreshRequest$ = authService.refreshAccessToken().pipe(
          map((res) => res.accessToken),
          finalize(() => (refreshRequest$ = null)),
          shareReplay(1),
        );
      }

      // Toutes les requêtes attendent le même renouvellement
      return refreshRequest$.pipe(
        switchMap((newToken) => {
          // Rejouer la requête avec le nouvel Access Token
          const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
          return next(retryReq);
        }),

        catchError((refreshError) => {
          authService.logout();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
