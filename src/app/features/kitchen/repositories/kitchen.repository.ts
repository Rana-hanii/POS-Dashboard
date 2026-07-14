import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, map, Observable, tap } from 'rxjs';

import { KitchenEventsHistoryDto, KitchenOverviewDto, KitchenQueueDto } from '../dto/kitchen.dto';
import {
  adaptActivityEvent,
  adaptOverview,
  adaptQueueItem,
} from '../adapters/kitchen.adapter';
import { KitchenActivityEvent, KitchenOverview, KitchenQueueItem } from '../models/kitchen.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'kitchen-cache';

@Injectable({ providedIn: 'root' })
export class KitchenRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getOverview(): Observable<KitchenOverview> {
    return this.http.get<KitchenOverviewDto>('/api/kitchen/overview').pipe(
      map(adaptOverview),
      tap(overview => void this.cache.put(CACHE_STORE, 'overview', overview, CACHE_TTL.KITCHEN)),
    );
  }

  getQueue(): Observable<KitchenQueueItem[]> {
    return this.http.get<KitchenQueueDto>('/api/kitchen/queue').pipe(
      map(dto => dto.queue.map(adaptQueueItem)),
      tap(queue => void this.cache.put(CACHE_STORE, 'queue', queue, CACHE_TTL.KITCHEN)),
    );
  }

  getEventsHistory(): Observable<KitchenActivityEvent[]> {
    return this.http.get<KitchenEventsHistoryDto>('/api/kitchen/events/history').pipe(
      map(dto => dto.events.map(adaptActivityEvent)),
    );
  }

  // ── Cache fallbacks (offline / request-failure) ──────────────────────────

  getCachedOverview(): Observable<KitchenOverview | null> {
    return from(this.cache.get<KitchenOverview>(CACHE_STORE, 'overview'));
  }

  getCachedQueue(): Observable<KitchenQueueItem[] | null> {
    return from(this.cache.get<KitchenQueueItem[]>(CACHE_STORE, 'queue'));
  }

  completeOrder(orderId: string): Observable<unknown> {
    return this.http.post(`/api/kitchen/orders/${orderId}/complete`, {});
  }

  simulateStation(stationId: string, action: 'overload' | 'recover' | 'offline' | 'maintenance'): Observable<unknown> {
    return this.http.post(`/api/kitchen/stations/${stationId}/simulate`, { action });
  }
}
