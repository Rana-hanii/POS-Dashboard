import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ReportsService } from './reports.service';
import { ReportsStore } from '../store/reports.store';
import { ReportsRepository } from '../repositories/reports.repository';
import type { ReportMetrics, RevenueDataPoint, StaffPerformance, KitchenAnalytics } from '../models/reports.model';

// ── Mock data ──────────────────────────────────────────────────────────────────

const MOCK_METRICS: ReportMetrics = {
  totalRevenueCents: 1_000_000, totalCovers: 100, avgCheckCents: 5000,
  activeOrders: 5, revenueGrowthPercent: 10, coverVsAvg: 90, avgCheckDeltaPercent: 2,
};
const MOCK_HOURLY: RevenueDataPoint[] = [{ label: '12:00', revenueCents: 100_000 }];
const MOCK_DAILY:  RevenueDataPoint[] = [{ label: 'Week 1', revenueCents: 800_000 }];
const MOCK_STAFF:  StaffPerformance[] = [{ id: 's1', name: 'Alice', role: 'Waiter', revenueCents: 300_000 }];
const MOCK_KITCHEN: KitchenAnalytics = {
  busyHours: [{ hour: '19:00', utilization: 90 }],
  topMargins: [],
  laborCostPercent: 25,
};

describe('ReportsService', () => {
  let service: ReportsService;
  let store: ReportsStore;
  let repoSpy: {
    getMetrics: ReturnType<typeof vi.fn>;
    getHourlyRevenue: ReturnType<typeof vi.fn>;
    getDailyRevenue: ReturnType<typeof vi.fn>;
    getTopStaff: ReturnType<typeof vi.fn>;
    getKitchenAnalytics: ReturnType<typeof vi.fn>;
    getCachedMetrics: ReturnType<typeof vi.fn>;
    getCachedHourlyRevenue: ReturnType<typeof vi.fn>;
    getCachedDailyRevenue: ReturnType<typeof vi.fn>;
    getCachedTopStaff: ReturnType<typeof vi.fn>;
    getCachedKitchenAnalytics: ReturnType<typeof vi.fn>;
  };

  const setupSuccessRepo = () => {
    repoSpy.getMetrics.mockReturnValue(of(MOCK_METRICS));
    repoSpy.getHourlyRevenue.mockReturnValue(of(MOCK_HOURLY));
    repoSpy.getDailyRevenue.mockReturnValue(of(MOCK_DAILY));
    repoSpy.getTopStaff.mockReturnValue(of(MOCK_STAFF));
    repoSpy.getKitchenAnalytics.mockReturnValue(of(MOCK_KITCHEN));
  };

  beforeEach(() => {
    repoSpy = {
      getMetrics:         vi.fn(),
      getHourlyRevenue:   vi.fn(),
      getDailyRevenue:    vi.fn(),
      getTopStaff:        vi.fn(),
      getKitchenAnalytics: vi.fn(),
      getCachedMetrics:            vi.fn().mockReturnValue(of(null)),
      getCachedHourlyRevenue:      vi.fn().mockReturnValue(of(null)),
      getCachedDailyRevenue:       vi.fn().mockReturnValue(of(null)),
      getCachedTopStaff:           vi.fn().mockReturnValue(of(null)),
      getCachedKitchenAnalytics:   vi.fn().mockReturnValue(of(null)),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ReportsRepository, useValue: repoSpy },
      ],
    });

    service = TestBed.inject(ReportsService);
    store   = TestBed.inject(ReportsStore);
  });

  // ── initialize / success ──────────────────────────────────────────────────

  it('initialize should call all 5 repository methods', () => {
    setupSuccessRepo();
    service.initialize();
    expect(repoSpy.getMetrics).toHaveBeenCalledTimes(1);
    expect(repoSpy.getHourlyRevenue).toHaveBeenCalledTimes(1);
    expect(repoSpy.getDailyRevenue).toHaveBeenCalledTimes(1);
    expect(repoSpy.getTopStaff).toHaveBeenCalledTimes(1);
    expect(repoSpy.getKitchenAnalytics).toHaveBeenCalledTimes(1);
  });

  it('initialize should set metrics in store', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.metrics()).toEqual(MOCK_METRICS);
  });

  it('initialize should set hourly revenue in store', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.hourlyRevenue()).toEqual(MOCK_HOURLY);
  });

  it('initialize should set top staff in store', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.topStaff()).toEqual(MOCK_STAFF);
  });

  it('initialize should set kitchen analytics in store', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.kitchenAnalytics()).toEqual(MOCK_KITCHEN);
  });

  it('initialize should set isLoading=false after success', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.isLoading()).toBe(false);
  });

  it('initialize should set hasError=false after success', () => {
    setupSuccessRepo();
    service.initialize();
    expect(store.hasError()).toBe(false);
  });

  // ── initialize / error ────────────────────────────────────────────────────

  it('should set hasError=true when a repository call fails', () => {
    repoSpy.getMetrics.mockReturnValue(throwError(() => new Error('Network error')));
    repoSpy.getHourlyRevenue.mockReturnValue(of(MOCK_HOURLY));
    repoSpy.getDailyRevenue.mockReturnValue(of(MOCK_DAILY));
    repoSpy.getTopStaff.mockReturnValue(of(MOCK_STAFF));
    repoSpy.getKitchenAnalytics.mockReturnValue(of(MOCK_KITCHEN));

    service.initialize();
    expect(store.hasError()).toBe(true);
  });

  it('should set isLoading=false even when there is an error', () => {
    repoSpy.getMetrics.mockReturnValue(throwError(() => new Error('Network error')));
    repoSpy.getHourlyRevenue.mockReturnValue(of(MOCK_HOURLY));
    repoSpy.getDailyRevenue.mockReturnValue(of(MOCK_DAILY));
    repoSpy.getTopStaff.mockReturnValue(of(MOCK_STAFF));
    repoSpy.getKitchenAnalytics.mockReturnValue(of(MOCK_KITCHEN));

    service.initialize();
    expect(store.isLoading()).toBe(false);
  });

  it('should fall back to cached metrics when the live request fails', () => {
    repoSpy.getMetrics.mockReturnValue(throwError(() => new Error('Network error')));
    repoSpy.getHourlyRevenue.mockReturnValue(of(MOCK_HOURLY));
    repoSpy.getDailyRevenue.mockReturnValue(of(MOCK_DAILY));
    repoSpy.getTopStaff.mockReturnValue(of(MOCK_STAFF));
    repoSpy.getKitchenAnalytics.mockReturnValue(of(MOCK_KITCHEN));
    repoSpy.getCachedMetrics.mockReturnValue(of(MOCK_METRICS));

    service.initialize();

    expect(store.metrics()).toEqual(MOCK_METRICS);
    expect(store.hasError()).toBe(false);
  });

  // ── refresh ────────────────────────────────────────────────────────────────

  it('refresh should re-call all repository methods', () => {
    setupSuccessRepo();
    service.initialize();
    service.refresh();
    expect(repoSpy.getMetrics).toHaveBeenCalledTimes(2);
    expect(repoSpy.getHourlyRevenue).toHaveBeenCalledTimes(2);
  });
});
