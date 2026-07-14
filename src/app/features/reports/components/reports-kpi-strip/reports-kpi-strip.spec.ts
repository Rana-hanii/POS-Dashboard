import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { ReportsKpiStripComponent } from './reports-kpi-strip';
import { ReportsFacade } from '../../facade/reports.facade';
import { LucideAngularModule, DollarSign, Users, Receipt, ShoppingBag, TrendingUp, TrendingDown } from 'lucide-angular';
import type { ReportMetrics, RevenueDataPoint, StaffPerformance, KitchenAnalytics, OrderTypeBreakdown, ReportPeriod, ReportsTab, RevenueView } from '../../models/reports.model';

// ── Mock Facade ────────────────────────────────────────────────────────────────

const makeMetrics = (overrides: Partial<ReportMetrics> = {}): ReportMetrics => ({
  totalRevenueCents:    142_850_50,
  totalCovers:          214,
  avgCheckCents:        6_675,
  activeOrders:         8,
  revenueGrowthPercent: 12,
  coverVsAvg:           182,
  avgCheckDeltaPercent: -2,
  ...overrides,
});

const createFacadeMock = (metrics: ReportMetrics | null = makeMetrics(), loading = false) => ({
  metrics:           signal(metrics),
  isLoading:         signal(loading),
  hasError:          signal(false),
  topStaff:          signal<StaffPerformance[]>([]),
  kitchenAnalytics:  signal<KitchenAnalytics | null>(null),
  orderBreakdown:    signal<OrderTypeBreakdown>({ dineIn: 0, takeaway: 0, delivery: 0 }),
  activeTab:         signal<ReportsTab>('overview'),
  period:            signal<ReportPeriod>('today'),
  revenueView:       signal<RevenueView>('hourly'),
  activeRevenueData: signal<RevenueDataPoint[]>([]),
  initialize:        vi.fn(),
  refresh:           vi.fn(),
  setTab:            vi.fn(),
  setPeriod:         vi.fn(),
  setRevenueView:    vi.fn(),
  exportCsv:         vi.fn(),
});

describe('ReportsKpiStripComponent', () => {
  let fixture: ComponentFixture<ReportsKpiStripComponent>;
  let mockFacade: ReturnType<typeof createFacadeMock>;

  beforeEach(async () => {
    mockFacade = createFacadeMock();

    await TestBed.configureTestingModule({
      imports: [
        ReportsKpiStripComponent,
        LucideAngularModule.pick({ DollarSign, Users, Receipt, ShoppingBag, TrendingUp, TrendingDown }),
      ],
      providers: [{ provide: ReportsFacade, useValue: mockFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportsKpiStripComponent);
    fixture.detectChanges();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render 4 KPI cards', () => {
    const cards = fixture.nativeElement.querySelectorAll('.kpi-card');
    expect(cards.length).toBe(4);
  });

  it('should display formatted total revenue', () => {
    const el: HTMLElement = fixture.nativeElement;
    // 14_285_050 cents = $142,850.50
    expect(el.textContent).toContain('$142,850.50');
  });

  it('should display total covers', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('214');
  });

  it('should display avg check', () => {
    const el: HTMLElement = fixture.nativeElement;
    // 6675 cents = $66.75
    expect(el.textContent).toContain('$66.75');
  });

  it('should display active orders', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('8');
  });

  // ── Loading state ──────────────────────────────────────────────────────────

  it('should show skeletons when isLoading=true', () => {
    mockFacade.isLoading.set(true);
    fixture.detectChanges();
    const skeletons = fixture.nativeElement.querySelectorAll('.kpi-card__skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('should NOT show skeletons when isLoading=false', () => {
    mockFacade.isLoading.set(false);
    fixture.detectChanges();
    const skeletons = fixture.nativeElement.querySelectorAll('.kpi-card__skeleton');
    expect(skeletons.length).toBe(0);
  });

  // ── Growth delta class ─────────────────────────────────────────────────────

  it('should show positive delta class when growth is positive', () => {
    mockFacade.metrics.set(makeMetrics({ revenueGrowthPercent: 5 }));
    fixture.detectChanges();
    const positiveDelta = fixture.nativeElement.querySelector('.kpi-card__delta--positive');
    expect(positiveDelta).toBeTruthy();
  });

  it('should show negative delta class when growth is negative', () => {
    mockFacade.metrics.set(makeMetrics({ revenueGrowthPercent: -3 }));
    fixture.detectChanges();
    const negativeDelta = fixture.nativeElement.querySelector('.kpi-card__delta--negative');
    expect(negativeDelta).toBeTruthy();
  });

  // ── Null metrics ───────────────────────────────────────────────────────────

  it('should not crash when metrics is null', () => {
    mockFacade.metrics.set(null);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
