import { inject, Injectable, Signal } from '@angular/core';

import { KitchenStore } from '../store/kitchen.store';
import { KitchenService } from '../services/kitchen.service';
import {
  KitchenActivityEvent,
  KitchenKpiStatuses,
  KitchenLoadDataPoint,
  KitchenOverview,
  KitchenQueueItem,
  KitchenStation,
  KitchenStationId,
} from '../models/kitchen.model';

/**
 * KitchenFacade — the single entry-point for all components interacting with
 * the kitchen feature. Delegates reads to the store and writes to the service.
 */
@Injectable({ providedIn: 'root' })
export class KitchenFacade {
  private readonly store   = inject(KitchenStore);
  private readonly service = inject(KitchenService);

  // ── Read signals ───────────────────────────────────────────────────────────

  readonly overview:  Signal<KitchenOverview | null>  = this.store.overview;
  readonly queue:     Signal<KitchenQueueItem[]>      = this.store.queue;
  readonly events:    Signal<KitchenActivityEvent[]>  = this.store.events;
  readonly history:   Signal<KitchenLoadDataPoint[]>  = this.store.history;
  readonly isLoading: Signal<boolean>                 = this.store.isLoading;
  readonly hasError:  Signal<boolean>                 = this.store.hasError;
  readonly isLive:    Signal<boolean>                 = this.store.isLive;

  /** True when overall kitchen load ≥ 90% or status === 'critical'. */
  readonly isOverloaded: Signal<boolean>  = this.store.isOverloaded;
  readonly overallStatus                  = this.store.overallStatus;
  readonly loadPercent                    = this.store.loadPercent;
  readonly kpiStatuses: Signal<KitchenKpiStatuses> = this.store.kpiStatuses;
  readonly lateOrdersCount: Signal<number> = this.store.lateOrdersCount;

  /** Per-station memoised signal. Pass the result directly to card @Input. */
  getStation(id: KitchenStationId): Signal<KitchenStation | null> {
    return this.store.getStation(id);
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  initialize(): void {
    this.service.initialize();
  }

  refresh(): void {
    this.service.refresh();
  }

  completeOrder(orderId: string): void {
    this.service.completeOrder(orderId);
  }

  simulateStation(
    stationId: KitchenStationId,
    action: 'overload' | 'recover' | 'offline' | 'maintenance',
  ): void {
    this.service.simulateStation(stationId, action);
  }
}
