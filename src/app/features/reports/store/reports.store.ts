import { computed, Injectable, signal } from '@angular/core';

import {
  KitchenAnalytics,
  OrderTypeBreakdown,
  ReportMetrics,
  ReportPeriod,
  ReportsTab,
  RevenueDataPoint,
  RevenueView,
  StaffPerformance,
} from '../models/reports.model';

@Injectable({ providedIn: 'root' })
export class ReportsStore {

  // ── Private state ──────────────────────────────────────────────────────────
  private readonly _metrics          = signal<ReportMetrics | null>(null);
  private readonly _hourlyRevenue    = signal<RevenueDataPoint[]>([]);
  private readonly _dailyRevenue     = signal<RevenueDataPoint[]>([]);
  private readonly _topStaff         = signal<StaffPerformance[]>([]);
  private readonly _kitchenAnalytics = signal<KitchenAnalytics | null>(null);
  private readonly _orderBreakdown   = signal<OrderTypeBreakdown>({ dineIn: 0, takeaway: 0, delivery: 0 });

  private readonly _isLoading  = signal(false);
  private readonly _hasError   = signal(false);
  private readonly _activeTab  = signal<ReportsTab>('overview');
  private readonly _period     = signal<ReportPeriod>('today');
  private readonly _revenueView = signal<RevenueView>('hourly');

  // ── Public readonly signals ────────────────────────────────────────────────
  readonly metrics          = this._metrics.asReadonly();
  readonly hourlyRevenue    = this._hourlyRevenue.asReadonly();
  readonly dailyRevenue     = this._dailyRevenue.asReadonly();
  readonly topStaff         = this._topStaff.asReadonly();
  readonly kitchenAnalytics = this._kitchenAnalytics.asReadonly();
  readonly orderBreakdown   = this._orderBreakdown.asReadonly();
  readonly isLoading        = this._isLoading.asReadonly();
  readonly hasError         = this._hasError.asReadonly();
  readonly activeTab        = this._activeTab.asReadonly();
  readonly period           = this._period.asReadonly();
  readonly revenueView      = this._revenueView.asReadonly();

  // ── Computed ───────────────────────────────────────────────────────────────
  readonly activeRevenueData = computed<RevenueDataPoint[]>(() =>
    this._revenueView() === 'hourly' ? this._hourlyRevenue() : this._dailyRevenue(),
  );

  // ── Mutators ───────────────────────────────────────────────────────────────
  setMetrics(m: ReportMetrics): void          { this._metrics.set(m); }
  setHourlyRevenue(d: RevenueDataPoint[]): void { this._hourlyRevenue.set(d); }
  setDailyRevenue(d: RevenueDataPoint[]): void  { this._dailyRevenue.set(d); }
  setTopStaff(s: StaffPerformance[]): void    { this._topStaff.set(s); }
  setKitchenAnalytics(k: KitchenAnalytics): void { this._kitchenAnalytics.set(k); }
  setOrderBreakdown(b: OrderTypeBreakdown): void  { this._orderBreakdown.set(b); }
  setLoading(v: boolean): void                { this._isLoading.set(v); }
  setError(v: boolean): void                  { this._hasError.set(v); }
  setActiveTab(t: ReportsTab): void           { this._activeTab.set(t); }
  setPeriod(p: ReportPeriod): void            { this._period.set(p); }
  setRevenueView(v: RevenueView): void        { this._revenueView.set(v); }
}
