import { inject, Injectable, Signal } from '@angular/core';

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
import { ReportsService } from '../services/reports.service';
import { ReportsStore } from '../store/reports.store';

@Injectable({ providedIn: 'root' })
export class ReportsFacade {
  private readonly store   = inject(ReportsStore);
  private readonly service = inject(ReportsService);

  // ── Read signals ───────────────────────────────────────────────────────────
  readonly metrics:           Signal<ReportMetrics | null>    = this.store.metrics;
  readonly topStaff:          Signal<StaffPerformance[]>      = this.store.topStaff;
  readonly kitchenAnalytics:  Signal<KitchenAnalytics | null> = this.store.kitchenAnalytics;
  readonly orderBreakdown:    Signal<OrderTypeBreakdown>      = this.store.orderBreakdown;
  readonly isLoading:         Signal<boolean>                 = this.store.isLoading;
  readonly hasError:          Signal<boolean>                 = this.store.hasError;
  readonly activeTab:         Signal<ReportsTab>              = this.store.activeTab;
  readonly period:            Signal<ReportPeriod>            = this.store.period;
  readonly revenueView:       Signal<RevenueView>             = this.store.revenueView;
  readonly activeRevenueData: Signal<RevenueDataPoint[]>      = this.store.activeRevenueData;

  // ── Commands ───────────────────────────────────────────────────────────────

  initialize(): void {
    this.service.initialize();
  }

  refresh(): void {
    this.service.refresh();
  }

  setTab(tab: ReportsTab): void {
    this.store.setActiveTab(tab);
  }

  setPeriod(period: ReportPeriod): void {
    this.store.setPeriod(period);
    this.service.refresh();
  }

  setRevenueView(view: RevenueView): void {
    this.store.setRevenueView(view);
  }

  exportCsv(): void {
    const data = this.store.activeRevenueData();
    const rows = [
      ['Label', 'Revenue ($)'],
      ...data.map(d => [d.label, (d.revenueCents / 100).toFixed(2)]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revenue-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
