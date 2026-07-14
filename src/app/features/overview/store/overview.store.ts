import { computed, Injectable, signal } from '@angular/core';
import type {
  ChartPeriod,
  KpiMetric,
  PopularItem,
  PopularItemsPeriod,
  RevenueDataPoint,
  StaffMember,
} from '../models/overview.model';

/**
 * OverviewStore
 *
 * Single source of truth for all Overview feature state.
 * Exposes only readonly signals — mutation happens via methods.
 * Components never inject this directly; they use OverviewFacade.
 */
@Injectable({ providedIn: 'root' })
export class OverviewStore {
  // ── Raw state signals ──────────────────────────────────────────────
  private readonly _metrics          = signal<KpiMetric[]>([]);
  private readonly _hourlyRevenue    = signal<RevenueDataPoint[]>([]);
  private readonly _dailyRevenue     = signal<RevenueDataPoint[]>([]);
  private readonly _staff            = signal<StaffMember[]>([]);
  private readonly _popularItems     = signal<PopularItem[]>([]);
  private readonly _isLoading           = signal(false);
  private readonly _hasError            = signal(false);
  private readonly _errorMessage        = signal<string | null>(null);
  private readonly _chartPeriod         = signal<ChartPeriod>('hourly');
  private readonly _popularItemsPeriod  = signal<PopularItemsPeriod>('today');
  private readonly _itemsLoading        = signal(false);

  // ── Public readonly views ──────────────────────────────────────────
  readonly metrics              = this._metrics.asReadonly();
  readonly hourlyRevenue        = this._hourlyRevenue.asReadonly();
  readonly dailyRevenue         = this._dailyRevenue.asReadonly();
  readonly staff                = this._staff.asReadonly();
  readonly popularItems         = this._popularItems.asReadonly();
  readonly isLoading            = this._isLoading.asReadonly();
  readonly hasError             = this._hasError.asReadonly();
  readonly errorMessage         = this._errorMessage.asReadonly();
  readonly chartPeriod          = this._chartPeriod.asReadonly();
  readonly popularItemsPeriod   = this._popularItemsPeriod.asReadonly();
  readonly itemsLoading         = this._itemsLoading.asReadonly();

  // ── Computed signals ───────────────────────────────────────────────

  /** Active revenue dataset based on the selected chart period. */
  readonly activeRevenueData = computed<RevenueDataPoint[]>(() =>
    this._chartPeriod() === 'hourly'
      ? this._hourlyRevenue()
      : this._dailyRevenue(),
  );

  /** Chart x-axis labels derived from the active dataset. */
  readonly chartCategories = computed<string[]>(() =>
    this.activeRevenueData().map(p => p.label),
  );

  /** ApexCharts series array — pre-formatted for the chart component. */
  readonly chartSeries = computed(() => [
    {
      name: 'Revenue',
      data: this.activeRevenueData().map(p =>
        parseFloat((p.revenueCents / 100).toFixed(2)),
      ),
    },
  ]);

  /** True when the store has data and is not in a loading/error state. */
  readonly hasData = computed(
    () => !this._isLoading() && !this._hasError() && this._metrics().length > 0,
  );

  // ── Mutation methods (called only from OverviewService) ────────────

  setMetrics(metrics: KpiMetric[]): void {
    this._metrics.set(metrics);
  }

  setHourlyRevenue(data: RevenueDataPoint[]): void {
    this._hourlyRevenue.set(data);
  }

  setDailyRevenue(data: RevenueDataPoint[]): void {
    this._dailyRevenue.set(data);
  }

  setStaff(staff: StaffMember[]): void {
    this._staff.set(staff);
  }

  setPopularItems(items: PopularItem[]): void {
    this._popularItems.set(items);
  }

  setLoading(loading: boolean): void {
    this._isLoading.set(loading);
  }

  setError(message: string | null): void {
    this._hasError.set(message !== null);
    this._errorMessage.set(message);
  }

  setChartPeriod(period: ChartPeriod): void {
    this._chartPeriod.set(period);
  }

  setPopularItemsPeriod(period: PopularItemsPeriod): void {
    this._popularItemsPeriod.set(period);
  }

  setItemsLoading(loading: boolean): void {
    this._itemsLoading.set(loading);
  }

  reset(): void {
    this._metrics.set([]);
    this._hourlyRevenue.set([]);
    this._dailyRevenue.set([]);
    this._staff.set([]);
    this._popularItems.set([]);
    this._isLoading.set(false);
    this._hasError.set(false);
    this._errorMessage.set(null);
  }
}
