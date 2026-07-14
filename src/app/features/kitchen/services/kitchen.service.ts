import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, switchMap, timer } from 'rxjs';

import {
  FakeWebSocketService,
  KitchenCapacityAlertEvent,
  KitchenStationUpdateEvent,
} from '../../../core/mock/fake-websocket.service';
import { KitchenRepository } from '../repositories/kitchen.repository';
import { KitchenStore } from '../store/kitchen.store';
import { KitchenActivityEvent, KitchenStationId, MAX_ACTIVITY_EVENTS } from '../models/kitchen.model';

@Injectable({ providedIn: 'root' })
export class KitchenService {
  private readonly repo       = inject(KitchenRepository);
  private readonly store      = inject(KitchenStore);
  private readonly wsService  = inject(FakeWebSocketService);
  private readonly destroyRef = inject(DestroyRef);

  private initialized = false;

  /** Call once from KitchenPageComponent.ngOnInit(). Safe to call multiple times. */
  initialize(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.startPolling();
    this.subscribeToWebSocket();
    this.loadEventsHistory();
  }

  // ── Polling: overview + queue every 15 s ─────────────────────────────────

  private startPolling(): void {
    timer(0, 15_000)
      .pipe(
        switchMap(() => this.repo.getOverview()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: overview => this.store.setOverview(overview),
        error: () => this.fallbackToCachedOverview(),
      });

    timer(2_000, 15_000)
      .pipe(
        switchMap(() => this.repo.getQueue()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: queue => this.store.setQueue(queue),
        error: () => this.fallbackToCachedQueue(),
      });
  }

  /** Offline/error fallback: serve the last cached overview snapshot, if any. */
  private fallbackToCachedOverview(): void {
    this.repo.getCachedOverview()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(cached => {
        if (cached) {
          this.store.setOverview(cached);
        } else {
          this.store.setError(true);
        }
      });
  }

  /** Offline/error fallback: serve the last cached queue snapshot, if any. */
  private fallbackToCachedQueue(): void {
    this.repo.getCachedQueue()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(cached => {
        if (cached) this.store.setQueue(cached);
        // else: non-fatal, queue simply remains stale
      });
  }

  // ── Initial event history ────────────────────────────────────────────────

  private loadEventsHistory(): void {
    this.repo.getEventsHistory()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: events => this.store.setEvents(events),
        error: () => { /* non-fatal */ },
      });
  }

  // ── WebSocket subscription ────────────────────────────────────────────────

  private subscribeToWebSocket(): void {
    // Station updates — every 8–15 s
    this.wsService.events$
      .pipe(
        filter((e): e is KitchenStationUpdateEvent => e.type === 'kitchen.station_update'),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(e => this.handleStationUpdate(e));

    // Capacity alerts — conditional
    this.wsService.events$
      .pipe(
        filter((e): e is KitchenCapacityAlertEvent => e.type === 'kitchen.capacity_alert'),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(e => this.handleCapacityAlert(e));
  }

  // ── Business rule handlers ────────────────────────────────────────────────

  private handleStationUpdate(event: KitchenStationUpdateEvent): void {
    const { stationId, utilizationPercent, currentLoad, capacity, status, timestamp } = event;

    this.store.updateStationLoad(stationId as KitchenStationId, utilizationPercent, currentLoad, status);

    // Push a critical event when station becomes overloaded
    if (utilizationPercent >= 90) {
      const stationName = stationId.charAt(0).toUpperCase() + stationId.slice(1);
      const activityEvent: KitchenActivityEvent = {
        id:        `ws-${Date.now()}-${stationId}`,
        type:      'station.overloaded',
        message:   `${stationName} station overloaded (${utilizationPercent}% capacity)`,
        severity:  'critical',
        stationId: stationId as KitchenStationId,
        timestamp,
      };
      this.store.pushEvent(activityEvent);
    } else if (utilizationPercent < 70) {
      // Push recovery event if previously might have been high
      const stationName = stationId.charAt(0).toUpperCase() + stationId.slice(1);
      const activityEvent: KitchenActivityEvent = {
        id:        `ws-${Date.now()}-${stationId}-ok`,
        type:      'kitchen.station_update',
        message:   `${stationName} station load updated (${utilizationPercent}%)`,
        severity:  'info',
        stationId: stationId as KitchenStationId,
        timestamp,
      };
      this.store.pushEvent(activityEvent);
    }
  }

  private handleCapacityAlert(event: KitchenCapacityAlertEvent): void {
    const { overallLoad, criticalStations, timestamp } = event;

    const critical = criticalStations.map(id => id.charAt(0).toUpperCase() + id.slice(1)).join(', ');
    const message  = criticalStations.length > 0
      ? `Kitchen at ${overallLoad}% — critical stations: ${critical}`
      : `Kitchen load at ${overallLoad}%`;

    const activityEvent: KitchenActivityEvent = {
      id:       `ws-${Date.now()}-alert`,
      type:     'kitchen.capacity_alert',
      message,
      severity: overallLoad >= 90 ? 'critical' : 'warning',
      timestamp,
    };
    this.store.pushEvent(activityEvent);
  }

  // ── Manual refresh (callable from UI) ────────────────────────────────────

  refresh(): void {
    this.store.setLoading(true);
    this.repo.getOverview()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: overview => this.store.setOverview(overview),
        error: () => this.fallbackToCachedOverview(),
      });

    this.repo.getQueue()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: queue => this.store.setQueue(queue),
        error: () => this.fallbackToCachedQueue(),
      });
  }

  completeOrder(orderId: string): void {
    // Optimistic update — remove from queue immediately
    this.store.completeQueueItem(orderId);
    this.repo.completeOrder(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.refresh(),
        error: () => this.refresh(), // reload queue on error to reconcile
      });
  }

  simulateStation(stationId: string, action: 'overload' | 'recover' | 'offline' | 'maintenance'): void {
    this.repo.simulateStation(stationId, action)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.refresh(),
        error: () => { /* non-fatal */ },
      });
  }
}
