import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OverviewPageComponent } from './overview-page';
import { OverviewFacade } from '../../facade/overview.facade';

describe('OverviewPageComponent', () => {
  let fixture: ComponentFixture<OverviewPageComponent>;
  const facadeMock = {
    loadDashboard: vi.fn(),
    isLoading: () => false,
    hasError: () => false,
    metrics: () => [],
    activeRevenueData: () => [],
    chartCategories: () => [],
    chartSeries: () => [],
    chartPeriod: () => 'hourly',
    staff: () => [],
    popularItems: () => [],
    popularItemsPeriod: () => 'today',
    itemsLoading: () => false,
    setChartPeriod: vi.fn(),
    setPopularItemsPeriod: vi.fn(),
    refresh: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewPageComponent],
      providers: [{ provide: OverviewFacade, useValue: facadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(OverviewPageComponent);
    fixture.detectChanges();
  });

  it('should call facade.loadDashboard on init', () => {
    expect(facadeMock.loadDashboard).toHaveBeenCalled();
  });
});
