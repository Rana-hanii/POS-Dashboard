import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ReportsFacade } from './reports.facade';
import { ReportsStore } from '../store/reports.store';
import { ReportsRepository } from '../repositories/reports.repository';
import { FakeWebSocketService } from '../../../core/mock/fake-websocket.service';
import { Subject } from 'rxjs';
import type { ReportMetrics, RevenueDataPoint, StaffPerformance, KitchenAnalytics } from '../models/reports.model';

const MOCK_METRICS: ReportMetrics = {
  totalRevenueCents: 500_000, totalCovers: 50, avgCheckCents: 5000,
  activeOrders: 3, revenueGrowthPercent: 5, coverVsAvg: 45, avgCheckDeltaPercent: 1,
};
const MOCK_HOURLY: RevenueDataPoint[] = [{ label: '12:00', revenueCents: 50_000 }];
const MOCK_DAILY: RevenueDataPoint[]  = [{ label: 'Week 1', revenueCents: 400_000 }];
const MOCK_STAFF: StaffPerformance[]  = [];
const MOCK_KITCHEN: KitchenAnalytics  = { busyHours: [], topMargins: [], laborCostPercent: 20 };

const setupRepo = () => ({
  getMetrics:          vi.fn().mockReturnValue(of(MOCK_METRICS)),
  getHourlyRevenue:    vi.fn().mockReturnValue(of(MOCK_HOURLY)),
  getDailyRevenue:     vi.fn().mockReturnValue(of(MOCK_DAILY)),
  getTopStaff:         vi.fn().mockReturnValue(of(MOCK_STAFF)),
  getKitchenAnalytics: vi.fn().mockReturnValue(of(MOCK_KITCHEN)),
});

describe('ReportsFacade', () => {
  let facade: ReportsFacade;
  let store: ReportsStore;
  let repo: ReturnType<typeof setupRepo>;

  beforeEach(() => {
    repo = setupRepo();
    TestBed.configureTestingModule({
      providers: [
        { provide: ReportsRepository, useValue: repo },
        {
          provide: FakeWebSocketService,
          useValue: { events$: new Subject() },
        },
      ],
    });
    facade = TestBed.inject(ReportsFacade);
    store  = TestBed.inject(ReportsStore);
  });

  // ── initialize ─────────────────────────────────────────────────────────────

  it('initialize should load data into store', () => {
    facade.initialize();
    expect(facade.metrics()).toEqual(MOCK_METRICS);
    expect(facade.isLoading()).toBe(false);
  });

  // ── setTab ─────────────────────────────────────────────────────────────────

  it('setTab should change activeTab in store', () => {
    facade.setTab('staff');
    expect(facade.activeTab()).toBe('staff');
  });

  it('setTab should cycle through all tabs', () => {
    facade.setTab('kitchen');
    expect(facade.activeTab()).toBe('kitchen');
    facade.setTab('overview');
    expect(facade.activeTab()).toBe('overview');
  });

  // ── setPeriod ──────────────────────────────────────────────────────────────

  it('setPeriod should update period and trigger refresh', () => {
    facade.initialize();
    const callsBefore = repo.getMetrics.mock.calls.length;

    facade.setPeriod('7days');

    expect(facade.period()).toBe('7days');
    expect(repo.getMetrics.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  // ── setRevenueView ────────────────────────────────────────────────────────

  it('setRevenueView should update revenueView signal', () => {
    facade.setRevenueView('daily');
    expect(facade.revenueView()).toBe('daily');
  });

  it('setRevenueView should switch activeRevenueData source', () => {
    facade.initialize();

    facade.setRevenueView('hourly');
    expect(facade.activeRevenueData()).toEqual(MOCK_HOURLY);

    facade.setRevenueView('daily');
    expect(facade.activeRevenueData()).toEqual(MOCK_DAILY);
  });

  // ── refresh ────────────────────────────────────────────────────────────────

  it('refresh should re-fetch all data', () => {
    facade.initialize();
    const calls = repo.getMetrics.mock.calls.length;
    facade.refresh();
    expect(repo.getMetrics.mock.calls.length).toBe(calls + 1);
  });

  // ── exportCsv ─────────────────────────────────────────────────────────────

  it('exportCsv should not throw when data is available', () => {
    facade.initialize();

    // Mock browser APIs for CSV download
    const createObjectURL = vi.fn().mockReturnValue('blob:url');
    const revokeObjectURL = vi.fn();
    const clickFn         = vi.fn();

    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;

    // Stub document.createElement for the anchor
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'a') {
        const el = origCreate('a');
        el.click = clickFn;
        return el;
      }
      return origCreate(tag);
    });

    expect(() => facade.exportCsv()).not.toThrow();
    expect(createObjectURL).toHaveBeenCalled();
    expect(clickFn).toHaveBeenCalled();

    vi.restoreAllMocks();
  });

  // ── signal pass-through ────────────────────────────────────────────────────

  it('should expose all store signals as readonly', () => {
    expect(typeof facade.metrics).toBe('function'); // Signal is callable
    expect(typeof facade.isLoading).toBe('function');
    expect(typeof facade.hasError).toBe('function');
    expect(typeof facade.activeTab).toBe('function');
    expect(typeof facade.period).toBe('function');
    expect(typeof facade.revenueView).toBe('function');
    expect(typeof facade.topStaff).toBe('function');
    expect(typeof facade.kitchenAnalytics).toBe('function');
  });
});
