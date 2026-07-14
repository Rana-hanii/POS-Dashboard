import { TestBed } from '@angular/core/testing';
import { ReportsStore } from './reports.store';
import { ReportMetrics, RevenueDataPoint, StaffPerformance, KitchenAnalytics } from '../models/reports.model';

const MOCK_METRICS: ReportMetrics = {
  totalRevenueCents:    14_285_050,
  totalCovers:          214,
  avgCheckCents:        6_675,
  activeOrders:         8,
  revenueGrowthPercent: 12,
  coverVsAvg:           182,
  avgCheckDeltaPercent: -2,
};

const MOCK_HOURLY: RevenueDataPoint[] = [
  { label: '11:00', revenueCents: 112_000 },
  { label: '12:00', revenueCents: 245_000 },
];

const MOCK_DAILY: RevenueDataPoint[] = [
  { label: 'Week 1', revenueCents: 2_800_000 },
  { label: 'Week 2', revenueCents: 4_200_000 },
];

const MOCK_STAFF: StaffPerformance[] = [
  { id: 's1', name: 'Alice', role: 'Waiter', revenueCents: 500_000 },
  { id: 's2', name: 'Bob',   role: 'Chef',   revenueCents: 400_000 },
];

const MOCK_KITCHEN: KitchenAnalytics = {
  busyHours:        [{ hour: '19:00', utilization: 95 }],
  topMargins:       [{ name: 'Wagyu', category: 'Main', marginPercent: 78, profitPerUnit: 6200 }],
  laborCostPercent: 28,
};

describe('ReportsStore', () => {
  let store: ReportsStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ReportsStore);
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it('should initialise with null metrics', () => {
    expect(store.metrics()).toBeNull();
  });

  it('should initialise with empty revenue arrays', () => {
    expect(store.hourlyRevenue()).toEqual([]);
    expect(store.dailyRevenue()).toEqual([]);
  });

  it('should initialise in loading=false, error=false state', () => {
    expect(store.isLoading()).toBe(false);
    expect(store.hasError()).toBe(false);
  });

  it('should default to overview tab and today period', () => {
    expect(store.activeTab()).toBe('overview');
    expect(store.period()).toBe('today');
  });

  it('should default revenueView to hourly', () => {
    expect(store.revenueView()).toBe('hourly');
  });

  // ── Mutators ───────────────────────────────────────────────────────────────

  it('should set metrics', () => {
    store.setMetrics(MOCK_METRICS);
    expect(store.metrics()).toEqual(MOCK_METRICS);
  });

  it('should set hourly revenue', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    expect(store.hourlyRevenue()).toEqual(MOCK_HOURLY);
  });

  it('should set daily revenue', () => {
    store.setDailyRevenue(MOCK_DAILY);
    expect(store.dailyRevenue()).toEqual(MOCK_DAILY);
  });

  it('should set top staff', () => {
    store.setTopStaff(MOCK_STAFF);
    expect(store.topStaff()).toEqual(MOCK_STAFF);
  });

  it('should set kitchen analytics', () => {
    store.setKitchenAnalytics(MOCK_KITCHEN);
    expect(store.kitchenAnalytics()).toEqual(MOCK_KITCHEN);
  });

  it('should set loading state', () => {
    store.setLoading(true);
    expect(store.isLoading()).toBe(true);
    store.setLoading(false);
    expect(store.isLoading()).toBe(false);
  });

  it('should set error state', () => {
    store.setError(true);
    expect(store.hasError()).toBe(true);
  });

  it('should set active tab', () => {
    store.setActiveTab('staff');
    expect(store.activeTab()).toBe('staff');
    store.setActiveTab('kitchen');
    expect(store.activeTab()).toBe('kitchen');
  });

  it('should set period', () => {
    store.setPeriod('7days');
    expect(store.period()).toBe('7days');
  });

  it('should set revenue view', () => {
    store.setRevenueView('daily');
    expect(store.revenueView()).toBe('daily');
  });

  // ── Computed: activeRevenueData ────────────────────────────────────────────

  it('activeRevenueData should return hourly data when view is hourly', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    store.setDailyRevenue(MOCK_DAILY);
    store.setRevenueView('hourly');
    expect(store.activeRevenueData()).toEqual(MOCK_HOURLY);
  });

  it('activeRevenueData should return daily data when view is daily', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    store.setDailyRevenue(MOCK_DAILY);
    store.setRevenueView('daily');
    expect(store.activeRevenueData()).toEqual(MOCK_DAILY);
  });

  it('activeRevenueData should react to revenueView toggle', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    store.setDailyRevenue(MOCK_DAILY);

    store.setRevenueView('hourly');
    expect(store.activeRevenueData()).toBe(store.hourlyRevenue());

    store.setRevenueView('daily');
    expect(store.activeRevenueData()).toBe(store.dailyRevenue());
  });
});
