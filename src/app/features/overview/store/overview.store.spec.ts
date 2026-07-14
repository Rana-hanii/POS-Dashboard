import { TestBed } from '@angular/core/testing';
import { OverviewStore } from './overview.store';
import type { KpiMetric, RevenueDataPoint } from '../models/overview.model';

const MOCK_METRICS: KpiMetric[] = [
  { id: 'revenue', label: 'Revenue', value: '$12,000', iconName: 'circle-dollar-sign', numericValue: 1_200_000 },
];

const MOCK_HOURLY: RevenueDataPoint[] = [
  { label: '11:00', revenueCents: 100_000 },
  { label: '12:00', revenueCents: 200_000 },
];

describe('OverviewStore', () => {
  let store: OverviewStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(OverviewStore);
  });

  it('should initialise with empty metrics', () => {
    expect(store.metrics()).toEqual([]);
  });

  it('should default chart period to hourly', () => {
    expect(store.chartPeriod()).toBe('hourly');
  });

  it('setMetrics should update metrics signal', () => {
    store.setMetrics(MOCK_METRICS);
    expect(store.metrics()).toEqual(MOCK_METRICS);
  });

  it('activeRevenueData should return hourly data by default', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    expect(store.activeRevenueData()).toEqual(MOCK_HOURLY);
  });

  it('setChartPeriod daily should switch active revenue dataset', () => {
    store.setHourlyRevenue(MOCK_HOURLY);
    store.setDailyRevenue([{ label: 'Week 1', revenueCents: 500_000 }]);
    store.setChartPeriod('daily');
    expect(store.activeRevenueData()[0].label).toBe('Week 1');
  });
});
