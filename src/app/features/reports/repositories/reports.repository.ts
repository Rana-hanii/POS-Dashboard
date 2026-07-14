import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';

import {
  adaptDailyRevenue,
  adaptHourlyRevenue,
  adaptKitchenAnalytics,
  adaptMetrics,
  adaptTopStaff,
} from '../adapters/reports.adapter';
import {
  DailyRevenueResponseDto,
  HourlyRevenueResponseDto,
  KitchenAnalyticsDto,
  ReportMetricsDto,
  TopStaffResponseDto,
} from '../dto/reports.dto';
import {
  KitchenAnalytics,
  ReportMetrics,
  RevenueDataPoint,
  StaffPerformance,
} from '../models/reports.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'reports-cache';

@Injectable({ providedIn: 'root' })
export class ReportsRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getMetrics(): Observable<ReportMetrics> {
    return this.http
      .get<ReportMetricsDto>('/api/reports/overview')
      .pipe(
        map(adaptMetrics),
        tap(data => void this.cache.put(CACHE_STORE, 'metrics', data, CACHE_TTL.REPORTS)),
      );
  }

  getHourlyRevenue(): Observable<RevenueDataPoint[]> {
    return this.http
      .get<HourlyRevenueResponseDto>('/api/reports/hourly')
      .pipe(
        map(adaptHourlyRevenue),
        tap(data => void this.cache.put(CACHE_STORE, 'hourly', data, CACHE_TTL.REPORTS)),
      );
  }

  getDailyRevenue(): Observable<RevenueDataPoint[]> {
    return this.http
      .get<DailyRevenueResponseDto>('/api/reports/daily')
      .pipe(
        map(adaptDailyRevenue),
        tap(data => void this.cache.put(CACHE_STORE, 'daily', data, CACHE_TTL.REPORTS)),
      );
  }

  getTopStaff(): Observable<StaffPerformance[]> {
    return this.http
      .get<TopStaffResponseDto>('/api/staff/top')
      .pipe(
        map(adaptTopStaff),
        tap(data => void this.cache.put(CACHE_STORE, 'top-staff', data, CACHE_TTL.REPORTS)),
      );
  }

  getKitchenAnalytics(): Observable<KitchenAnalytics> {
    return this.http
      .get<KitchenAnalyticsDto>('/api/reports/staff')
      .pipe(
        map(adaptKitchenAnalytics),
        tap(data => void this.cache.put(CACHE_STORE, 'kitchen-analytics', data, CACHE_TTL.REPORTS)),
      );
  }

  // ── Cache fallbacks (offline / request-failure) ──────────────────────────

  getCachedMetrics(): Observable<ReportMetrics | null> {
    return from(this.cache.get<ReportMetrics>(CACHE_STORE, 'metrics'));
  }

  getCachedHourlyRevenue(): Observable<RevenueDataPoint[] | null> {
    return from(this.cache.get<RevenueDataPoint[]>(CACHE_STORE, 'hourly'));
  }

  getCachedDailyRevenue(): Observable<RevenueDataPoint[] | null> {
    return from(this.cache.get<RevenueDataPoint[]>(CACHE_STORE, 'daily'));
  }

  getCachedTopStaff(): Observable<StaffPerformance[] | null> {
    return from(this.cache.get<StaffPerformance[]>(CACHE_STORE, 'top-staff'));
  }

  getCachedKitchenAnalytics(): Observable<KitchenAnalytics | null> {
    return from(this.cache.get<KitchenAnalytics>(CACHE_STORE, 'kitchen-analytics'));
  }
}
