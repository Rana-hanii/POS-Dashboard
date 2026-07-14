import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { NetworkStatusService } from '../offline/network-status.service';
import { OfflineQueueService } from '../offline/offline-queue.service';

/** Mutating HTTP methods that should be queued when offline. */
const QUEUABLE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const offlineInterceptor: HttpInterceptorFn = (req, next) => {
  const networkStatus = inject(NetworkStatusService);
  const offlineQueue = inject(OfflineQueueService);

  if (networkStatus.isOnline()) {
    return next(req);
  }

  if (QUEUABLE_METHODS.has(req.method)) {
    offlineQueue.enqueue(serializeRequest(req));
    return throwError(() => new Error('Request queued for offline sync.'));
  }

  return throwError(() => new Error('You are currently offline.'));
};

function serializeRequest(req: HttpRequest<unknown>): SerializedRequest {
  return {
    url: req.url,
    method: req.method,
    body: req.body,
    headers: req.headers.keys().reduce<Record<string, string>>((acc, key) => {
      acc[key] = req.headers.get(key) ?? '';
      return acc;
    }, {}),
    queuedAt: new Date().toISOString(),
  };
}

export interface SerializedRequest {
  readonly url: string;
  readonly method: string;
  readonly body: unknown;
  readonly headers: Record<string, string>;
  readonly queuedAt: string;
}
