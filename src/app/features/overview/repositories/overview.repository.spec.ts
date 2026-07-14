import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { OverviewRepository } from './overview.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { OverviewMetricsDto, PopularItemsDto, RevenueDataDto, TopStaffDto } from '../dto/overview.dto';

describe('OverviewRepository', () => {
  let repo: OverviewRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(OverviewRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getMetrics ────────────────────────────────────────────────────────────────

  it('getMetrics should GET /api/reports/overview and write the response to cache', () => {
    const dto: OverviewMetricsDto = {
      totalRevenueCents: 500_000, totalCovers: 50, avgCheckCents: 5_000,
      activeOrders: 3, revenueGrowthPercent: 5, coverVsAvg: 45, avgCheckDeltaPercent: 1,
    };
    let result: unknown;
    repo.getMetrics().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/reports/overview');
    expect(req.request.method).toBe('GET');
    req.flush(dto);

    expect(result).toEqual(dto);
    expect(cacheSpy.put).toHaveBeenCalledWith('dashboard-cache', 'metrics', dto, expect.any(Number));
  });

  // ── getHourlyRevenue ──────────────────────────────────────────────────────────

  it('getHourlyRevenue should GET /api/reports/hourly and write to cache', () => {
    const dto: RevenueDataDto = { data: [{ hour: '12:00', revenueCents: 1_000 }] };
    repo.getHourlyRevenue().subscribe();

    httpMock.expectOne('/api/reports/hourly').flush(dto);

    expect(cacheSpy.put).toHaveBeenCalledWith('dashboard-cache', 'hourly', dto, expect.any(Number));
  });

  // ── getDailyRevenue ───────────────────────────────────────────────────────────

  it('getDailyRevenue should GET /api/reports/daily and write to cache', () => {
    const dto: RevenueDataDto = { data: [{ label: 'Mon', revenueCents: 2_000 }] };
    repo.getDailyRevenue().subscribe();

    httpMock.expectOne('/api/reports/daily').flush(dto);

    expect(cacheSpy.put).toHaveBeenCalledWith('dashboard-cache', 'daily', dto, expect.any(Number));
  });

  // ── getTopStaff ───────────────────────────────────────────────────────────────

  it('getTopStaff should GET /api/staff/top and write to cache', () => {
    const dto: TopStaffDto = { staff: [] };
    repo.getTopStaff().subscribe();

    httpMock.expectOne('/api/staff/top').flush(dto);

    expect(cacheSpy.put).toHaveBeenCalledWith('dashboard-cache', 'top-staff', dto, expect.any(Number));
  });

  // ── getPopularItems ───────────────────────────────────────────────────────────

  it('getPopularItems should GET /api/inventory/popular with the period query param', () => {
    const dto: PopularItemsDto = { items: [] };
    repo.getPopularItems('week').subscribe();

    const req = httpMock.expectOne('/api/inventory/popular?period=week');
    expect(req.request.method).toBe('GET');
    req.flush(dto);

    expect(cacheSpy.put).toHaveBeenCalledWith('dashboard-cache', 'popular-week', dto, expect.any(Number));
  });

  it('getPopularItems should default to the "today" period', () => {
    repo.getPopularItems().subscribe();
    httpMock.expectOne('/api/inventory/popular?period=today').flush({ items: [] });
  });

  // ── Cache fallbacks ───────────────────────────────────────────────────────────

  it('getCachedMetrics should read from the dashboard-cache store', async () => {
    cacheSpy.get.mockResolvedValue({ totalRevenueCents: 1 });
    let result: unknown;
    repo.getCachedMetrics().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('dashboard-cache', 'metrics');
    expect(result).toEqual({ totalRevenueCents: 1 });
  });

  it('getCachedPopularItems should read using the period-specific cache key', async () => {
    repo.getCachedPopularItems('week').subscribe();
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('dashboard-cache', 'popular-week');
  });
});
