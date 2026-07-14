import { inject, Injectable } from '@angular/core';
import type { ChartPeriod, PopularItemsPeriod } from '../models/overview.model';
import { OverviewService } from '../services/overview.service';
import { OverviewStore } from '../store/overview.store';

/**
 * OverviewFacade
 *
 * The public API of the Overview feature.
 * This is the ONLY class that components are allowed to inject.
 * Exposes typed readonly signals and action methods.
 */
@Injectable({ providedIn: 'root' })
export class OverviewFacade {
  private readonly store   = inject(OverviewStore);
  private readonly service = inject(OverviewService);

  // ── Signals exposed to components (read-only) ─────────────────────
  readonly metrics             = this.store.metrics;
  readonly staff               = this.store.staff;
  readonly popularItems        = this.store.popularItems;
  readonly isLoading           = this.store.isLoading;
  readonly hasError            = this.store.hasError;
  readonly errorMessage        = this.store.errorMessage;
  readonly hasData             = this.store.hasData;
  readonly chartPeriod         = this.store.chartPeriod;
  readonly chartSeries         = this.store.chartSeries;
  readonly chartCategories     = this.store.chartCategories;
  readonly popularItemsPeriod  = this.store.popularItemsPeriod;
  readonly itemsLoading        = this.store.itemsLoading;

  // ── Actions ────────────────────────────────────────────────────────

  /** Load all dashboard data. Call on page init and on retry. */
  loadDashboard(): void {
    this.service.loadDashboard();
  }

  /** Switch revenue chart between hourly and daily views. */
  setChartPeriod(period: ChartPeriod): void {
    this.store.setChartPeriod(period);
  }

  /** Switch popular items between today / this week / this month. */
  setPopularItemsPeriod(period: PopularItemsPeriod): void {
    this.service.loadPopularItems(period);
  }
}
