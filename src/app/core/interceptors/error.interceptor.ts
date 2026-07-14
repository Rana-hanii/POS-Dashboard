import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NetworkStatusService } from '../offline/network-status.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const networkStatus = inject(NetworkStatusService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!networkStatus.isOnline()) {
        return throwError(() => new Error('You are currently offline.'));
      }

      const message = buildErrorMessage(error);
      return throwError(() => new Error(message));
    }),
  );
};

function buildErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Unable to reach the server. Please check your connection.';
  }
  if (error.status >= 500) {
    return 'A server error occurred. Please try again later.';
  }
  if (error.status === 404) {
    return 'The requested resource was not found.';
  }
  if (error.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.status === 401) {
    return 'Your session has expired. Please log in again.';
  }
  return error.message ?? 'An unexpected error occurred.';
}
