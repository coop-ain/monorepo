import { AuthStore } from '../../features/authentication/stores/auth.store';
import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authStore = inject(AuthStore);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.debug('Error intercepted:', error);
      if (error.status === 401) {
        authStore.isRefreshProcessing.set(true);
        console.debug('Unauthorized request intercepted');
        authStore.handleUnauthorized().then(() => {
          authStore.isRefreshProcessing.set(false);
          authStore.isRefreshAlreadyProcessed.set(true);
        });
      }
      if (error.status === 403 && req.url.includes('/auth/refresh')) {
        authStore.logout();
      }
      return throwError(() => error);
    })
  );
};
