import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { ReportsRepository } from './reports.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type {
  DailyRevenueResponseDto,
  HourlyRevenueResponseDto,
  KitchenAnalyticsDto,
  ReportMetricsDto,
  TopStaffResponseDto,
} from '../dto/reports.dto';

describe('ReportsRepository', () => {
  let repo: ReportsRepository;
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
    repo = TestBed.inject(ReportsRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getMetrics ────────────────────────────────────────────────────────────────

  it('getMetrics should GET /api/reports/overview and adapt the response', () => {
    const dto: ReportMetricsDto = {
      totalRevenueCents: 500_000, totalCovers: 50, avgCheckCents: 5_000,
      activeOrders: 3, revenueGrowthPercent: 5, coverVsAvg: 45, avgCheckDeltaPercent: 1,
    };
    let result: unknown;
    repo.getMetrics().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/reports/overview');
    expect(req.request.method).toBe('GET');
    req.flush(dto);

    expect(result).toEqual(dto);
  });

  // ── getHourlyRevenue ──────────────────────────────────────────────────────────

  it('getHourlyRevenue should GET /api/reports/hourly and map hour → label', () => {
    const dto: HourlyRevenueResponseDto = { data: [{ hour: '12:00', revenueCents: 10_000 }] };
    let result: unknown;
    repo.getHourlyRevenue().subscribe(r => (result = r));

    httpMock.expectOne('/api/reports/hourly').flush(dto);

    expect(result).toEqual([{ label: '12:00', revenueCents: 10_000 }]);
  });

  // ── getDailyRevenue ───────────────────────────────────────────────────────────

  it('getDailyRevenue should GET /api/reports/daily and map label → label', () => {
    const dto: DailyRevenueResponseDto = { data: [{ label: 'Mon', revenueCents: 20_000 }] };
    let result: unknown;
    repo.getDailyRevenue().subscribe(r => (result = r));

    httpMock.expectOne('/api/reports/daily').flush(dto);

    expect(result).toEqual([{ label: 'Mon', revenueCents: 20_000 }]);
  });

  // ── getTopStaff ───────────────────────────────────────────────────────────────

  it('getTopStaff should GET /api/staff/top and adapt staff records', () => {
    const dto: TopStaffResponseDto = {
      staff: [{ id: 's1', name: 'Alice', role: 'Waiter', revenueCents: 300_000 }],
    };
    let result: unknown;
    repo.getTopStaff().subscribe(r => (result = r));

    httpMock.expectOne('/api/staff/top').flush(dto);

    expect(result).toEqual([
      { id: 's1', name: 'Alice', role: 'Waiter', revenueCents: 300_000, ordersCount: undefined, avatarUrl: undefined },
    ]);
  });

  // ── getKitchenAnalytics ───────────────────────────────────────────────────────

  it('getKitchenAnalytics should GET /api/reports/staff and adapt the response', () => {
    const dto: KitchenAnalyticsDto = {
      busyHours: [{ hour: '19:00', utilization: 90 }],
      topMargins: [],
      laborCostPercent: 25,
    };
    let result: unknown;
    repo.getKitchenAnalytics().subscribe(r => (result = r));

    httpMock.expectOne('/api/reports/staff').flush(dto);

    expect(result).toEqual(dto);
  });

  // ── Cache write-behind ────────────────────────────────────────────────────────

  it('getMetrics should write the adapted result to the reports-cache store', () => {
    const dto: ReportMetricsDto = {
      totalRevenueCents: 500_000, totalCovers: 50, avgCheckCents: 5_000,
      activeOrders: 3, revenueGrowthPercent: 5, coverVsAvg: 45, avgCheckDeltaPercent: 1,
    };
    repo.getMetrics().subscribe();
    httpMock.expectOne('/api/reports/overview').flush(dto);

    expect(cacheSpy.put).toHaveBeenCalledWith('reports-cache', 'metrics', expect.any(Object), expect.any(Number));
  });

  // ── Cache fallbacks ───────────────────────────────────────────────────────────

  it('getCachedMetrics should read from the reports-cache store', async () => {
    const cached = { totalRevenueCents: 1 } as unknown;
    cacheSpy.get.mockResolvedValue(cached);
    let result: unknown;
    repo.getCachedMetrics().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('reports-cache', 'metrics');
    expect(result).toBe(cached);
  });
});
