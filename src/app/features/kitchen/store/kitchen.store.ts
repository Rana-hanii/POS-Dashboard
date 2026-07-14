import { computed, Injectable, Signal, signal } from '@angular/core';

import {
  deriveKitchenKpiStatuses,
  KitchenActivityEvent,
  KitchenKpiStatuses,
  KitchenLoadDataPoint,
  KitchenOverview,
  KitchenQueueItem,
  KitchenStation,
  KitchenStationId,
  KitchenStationStatus,
  MAX_ACTIVITY_EVENTS,
  OVERLOAD_THRESHOLD,
} from '../models/kitchen.model';

@Injectable({ providedIn: 'root' })
export class KitchenStore {
  // ── Private state ──────────────────────────────────────────────────────────

  private readonly _overview  = signal<KitchenOverview | null>(null);
  private readonly _queue     = signal<KitchenQueueItem[]>([]);
  private readonly _events    = signal<KitchenActivityEvent[]>([]);
  private readonly _history   = signal<KitchenLoadDataPoint[]>([]);
  private readonly _isLoading = signal(true);
  private readonly _hasError  = signal(false);
  private readonly _isLive    = signal(true);

  /** Per-station memoised computed cache — only the affected card re-renders. */
  private readonly _stationCache = new Map<KitchenStationId, Signal<KitchenStation | null>>();

  // ── Public readonly signals ────────────────────────────────────────────────

  readonly overview  = this._overview.asReadonly();
  readonly queue     = this._queue.asReadonly();
  readonly events    = this._events.asReadonly();
  readonly history   = this._history.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly hasError  = this._hasError.asReadonly();
  readonly isLive    = this._isLive.asReadonly();

  // ── Derived signals ────────────────────────────────────────────────────────

  readonly isOverloaded = computed(
    () => (this._overview()?.loadPercent ?? 0) >= OVERLOAD_THRESHOLD
       || this._overview()?.status === 'critical',
  );

  readonly overallStatus = computed(() => this._overview()?.status ?? 'normal');

  readonly loadPercent = computed(() => this._overview()?.loadPercent ?? 0);

  /** Count of currently queued tickets flagged as delayed. */
  readonly lateOrdersCount = computed(
    () => this._queue().filter(q => q.hasDelay).length,
  );

  /** Per-metric severity ('normal' | 'warning' | 'critical') for KPI display. */
  readonly kpiStatuses: Signal<KitchenKpiStatuses> = computed(
    () => deriveKitchenKpiStatuses(this._overview()),
  );

  // ── Per-station memoised signal ────────────────────────────────────────────

  getStation(id: KitchenStationId): Signal<KitchenStation | null> {
    if (!this._stationCache.has(id)) {
      const sig = computed(
        () => this._overview()?.stations.find(s => s.id === id) ?? null,
      );
      this._stationCache.set(id, sig);
    }
    return this._stationCache.get(id)!;
  }

  // ── Mutators ───────────────────────────────────────────────────────────────

  setOverview(overview: KitchenOverview): void {
    this._overview.set(overview);
    this._isLoading.set(false);
    this._hasError.set(false);

    // Append load timeline points (seed a prior point so the chart can render immediately)
    this._history.update(prev => {
      const point = { timestamp: overview.updatedAt, loadPercent: overview.loadPercent };
      if (prev.length === 0) {
        const priorTs = new Date(new Date(overview.updatedAt).getTime() - 60_000).toISOString();
        return [{ timestamp: priorTs, loadPercent: overview.loadPercent }, point];
      }
      return [...prev, point].slice(-60);
    });
  }

  setQueue(items: KitchenQueueItem[]): void {
    this._queue.set(items);
  }

  setEvents(events: KitchenActivityEvent[]): void {
    this._events.set(events);
  }

  pushEvent(event: KitchenActivityEvent): void {
    this._events.update(prev => {
      const next = [event, ...prev];
      return next.slice(0, MAX_ACTIVITY_EVENTS);
    });
  }

  setHistory(history: KitchenLoadDataPoint[]): void {
    this._history.set(history);
  }

  updateStationLoad(
    stationId: KitchenStationId,
    utilizationPercent: number,
    currentLoad: number,
    status: KitchenStationStatus,
  ): void {
    this._overview.update(prev => {
      if (!prev) return prev;
      const stations = prev.stations.map(s =>
        s.id === stationId ? { ...s, utilizationPercent, currentLoad, status } : s,
      );
      const totalCap  = stations.reduce((acc, s) => acc + s.capacity, 0);
      const totalLoad = stations.reduce((acc, s) => acc + s.currentLoad, 0);
      const loadPercent = Math.round((totalLoad / totalCap) * 100);
      return { ...prev, stations, loadPercent };
    });
  }

  setLoading(loading: boolean): void {
    this._isLoading.set(loading);
  }

  setError(hasError: boolean): void {
    this._hasError.set(hasError);
    if (hasError) this._isLoading.set(false);
  }

  completeQueueItem(orderId: string): void {
    this._queue.update(items => items.filter(item => item.orderId !== orderId));
  }

  setLive(isLive: boolean): void {
    this._isLive.set(isLive);
  }
}
