import { AuthStore } from '../../features/authentication/stores/auth.store';
import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { catchError, from, Observable, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authStore = inject(AuthStore);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        if (req.url.includes('/auth/refresh')) {
          void authStore.logout();
          return throwError(() => error);
        }
        authStore.isRefreshProcessing.set(true);
        return from(authStore.handleUnauthorized()).pipe(
          switchMap(() => {
            authStore.isRefreshProcessing.set(false);
            authStore.isRefreshAlreadyProcessed.set(true);
            return next(req);
          }),
          catchError(refreshError => {
            authStore.isRefreshProcessing.set(false);
            void authStore.logout();
            return throwError(() => refreshError);
          })
        );
      }
      if (error.status === 403 && req.url.includes('/auth/refresh')) {
        void authStore.logout();
      }
      return throwError(() => error);
    })
  );
};
