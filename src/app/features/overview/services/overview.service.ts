import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import {
  adaptMetrics,
  adaptPopularItems,
  adaptRevenuePoints,
  adaptStaff,
} from '../adapters/overview.adapter';
import type { PopularItemsPeriod } from '../models/overview.model';
import { OverviewRepository } from '../repositories/overview.repository';
import { OverviewStore } from '../store/overview.store';

/**
 * OverviewService
 *
 * Orchestrates data loading for the Overview feature.
 * Contains no state of its own — delegates reads/writes to OverviewStore.
 * Contains no HTTP logic — delegates network calls to OverviewRepository.
 */
@Injectable({ providedIn: 'root' })
export class OverviewService {
  private readonly repo  = inject(OverviewRepository);
  private readonly store = inject(OverviewStore);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Loads all dashboard data in parallel.
   * Updates the store on success; sets error state on failure.
   */
  loadDashboard(): void {
    this.store.setLoading(true);
    this.store.setError(null);

    forkJoin({
      metrics:      this.repo.getMetrics(),
      hourly:       this.repo.getHourlyRevenue(),
      daily:        this.repo.getDailyRevenue(),
      staff:        this.repo.getTopStaff(),
      popularItems: this.repo.getPopularItems(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ metrics, hourly, daily, staff, popularItems }) => {
        this.store.setMetrics(adaptMetrics(metrics));
        this.store.setHourlyRevenue(adaptRevenuePoints(hourly.data));
        this.store.setDailyRevenue(adaptRevenuePoints(daily.data));
        this.store.setStaff(adaptStaff(staff.staff));
        this.store.setPopularItems(adaptPopularItems(popularItems.items));
        this.store.setLoading(false);
      },
      error: (err: unknown) => {
        const message =
          err instanceof Error ? err.message : 'Failed to load dashboard data.';
        this.store.setError(message);
        this.store.setLoading(false);
      },
    });
  }

  /**
   * Reloads only the popular items for a given period.
   * Called when the user switches the period filter — avoids a full reload.
   */
  loadPopularItems(period: PopularItemsPeriod): void {
    this.store.setPopularItemsPeriod(period);
    this.store.setItemsLoading(true);

    this.repo.getPopularItems(period).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (dto) => {
        this.store.setPopularItems(adaptPopularItems(dto.items));
        this.store.setItemsLoading(false);
      },
      error: () => {
        this.store.setItemsLoading(false);
      },
    });
  }
}
