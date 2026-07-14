import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type {
  OverviewMetricsDto,
  RevenueDataDto,
  TopStaffDto,
  PopularItemsDto,
} from '../dto/overview.dto';
import type { PopularItemsPeriod } from '../models/overview.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'dashboard-cache';

/**
 * OverviewRepository
 *
 * The only place in the Overview feature that speaks to HTTP.
 * MSW intercepts all calls in development — no environment config needed.
 * Returns raw DTOs; adapters handle the mapping.
 *
 * Cache strategy: write to IDB after each successful GET;
 * callers fall back to getCached* when offline.
 */
@Injectable({ providedIn: 'root' })
export class OverviewRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getMetrics(): Observable<OverviewMetricsDto> {
    return this.http.get<OverviewMetricsDto>('/api/reports/overview').pipe(
      tap(data => void this.cache.put(CACHE_STORE, 'metrics', data, CACHE_TTL.DASHBOARD)),
    );
  }

  getHourlyRevenue(): Observable<RevenueDataDto> {
    return this.http.get<RevenueDataDto>('/api/reports/hourly').pipe(
      tap(data => void this.cache.put(CACHE_STORE, 'hourly', data, CACHE_TTL.DASHBOARD)),
    );
  }

  getDailyRevenue(): Observable<RevenueDataDto> {
    return this.http.get<RevenueDataDto>('/api/reports/daily').pipe(
      tap(data => void this.cache.put(CACHE_STORE, 'daily', data, CACHE_TTL.DASHBOARD)),
    );
  }

  getTopStaff(): Observable<TopStaffDto> {
    return this.http.get<TopStaffDto>('/api/staff/top').pipe(
      tap(data => void this.cache.put(CACHE_STORE, 'top-staff', data, CACHE_TTL.DASHBOARD)),
    );
  }

  getPopularItems(period: PopularItemsPeriod = 'today'): Observable<PopularItemsDto> {
    return this.http.get<PopularItemsDto>(`/api/inventory/popular?period=${period}`).pipe(
      tap(data => void this.cache.put(CACHE_STORE, `popular-${period}`, data, CACHE_TTL.DASHBOARD)),
    );
  }

  // ── Cache fallbacks ────────────────────────────────────────────────────────

  getCachedMetrics(): Observable<OverviewMetricsDto | null> {
    return from(this.cache.get<OverviewMetricsDto>(CACHE_STORE, 'metrics'));
  }

  getCachedHourlyRevenue(): Observable<RevenueDataDto | null> {
    return from(this.cache.get<RevenueDataDto>(CACHE_STORE, 'hourly'));
  }

  getCachedDailyRevenue(): Observable<RevenueDataDto | null> {
    return from(this.cache.get<RevenueDataDto>(CACHE_STORE, 'daily'));
  }

  getCachedTopStaff(): Observable<TopStaffDto | null> {
    return from(this.cache.get<TopStaffDto>(CACHE_STORE, 'top-staff'));
  }

  getCachedPopularItems(period: PopularItemsPeriod = 'today'): Observable<PopularItemsDto | null> {
    return from(this.cache.get<PopularItemsDto>(CACHE_STORE, `popular-${period}`));
  }
}
