import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { ReportsRepository } from '../repositories/reports.repository';
import { ReportsStore } from '../store/reports.store';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly repo       = inject(ReportsRepository);
  private readonly store      = inject(ReportsStore);
  private readonly destroyRef = inject(DestroyRef);

  initialize(): void {
    this.loadAll();
  }

  refresh(): void {
    this.loadAll();
  }

  private loadAll(): void {
    this.store.setLoading(true);
    this.store.setError(false);

    forkJoin({
      metrics:    this.repo.getMetrics(),
      hourly:     this.repo.getHourlyRevenue(),
      daily:      this.repo.getDailyRevenue(),
      staff:      this.repo.getTopStaff(),
      kitchen:    this.repo.getKitchenAnalytics(),
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: ({ metrics, hourly, daily, staff, kitchen }) => {
        this.store.setMetrics(metrics);
        this.store.setHourlyRevenue(hourly);
        this.store.setDailyRevenue(daily);
        this.store.setTopStaff(staff);
        this.store.setKitchenAnalytics(kitchen);
        this.store.setLoading(false);
      },
      error: () => this.fallbackToCachedReports(),
    });
  }

  /** Offline/error fallback: serve the last cached report snapshot, if any. */
  private fallbackToCachedReports(): void {
    forkJoin({
      metrics: this.repo.getCachedMetrics(),
      hourly:  this.repo.getCachedHourlyRevenue(),
      daily:   this.repo.getCachedDailyRevenue(),
      staff:   this.repo.getCachedTopStaff(),
      kitchen: this.repo.getCachedKitchenAnalytics(),
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(({ metrics, hourly, daily, staff, kitchen }) => {
      const hasAnyCachedData = metrics || hourly || daily || staff || kitchen;
      if (metrics) this.store.setMetrics(metrics);
      if (hourly)  this.store.setHourlyRevenue(hourly);
      if (daily)   this.store.setDailyRevenue(daily);
      if (staff)   this.store.setTopStaff(staff);
      if (kitchen) this.store.setKitchenAnalytics(kitchen);
      if (!hasAnyCachedData) this.store.setError(true);
      this.store.setLoading(false);
    });
  }
}
