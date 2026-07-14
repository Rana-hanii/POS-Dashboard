import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { KitchenPageComponent } from './kitchen-page';
import { KitchenFacade } from '../../facade/kitchen.facade';

describe('KitchenPageComponent', () => {
  let fixture: ComponentFixture<KitchenPageComponent>;
  const facadeMock = {
    initialize: vi.fn(),
    isLoading: () => true,
    hasError: () => false,
    overview: () => null,
    queue: () => [],
    events: () => [],
    history: () => [],
    isLive: () => true,
    isOverloaded: () => false,
    overallStatus: () => 'normal',
    loadPercent: () => 0,
    kpiStatuses: () => ({
      load: 'normal',
      activeOrders: 'normal',
      delayedOrders: 'normal',
      avgPrepTime: 'normal',
      efficiency: 'normal',
    }),
    lateOrdersCount: () => 0,
    getStation: () => () => null,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KitchenPageComponent],
      providers: [{ provide: KitchenFacade, useValue: facadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(KitchenPageComponent);
    fixture.detectChanges();
  });

  it('should call facade.initialize on init', () => {
    expect(facadeMock.initialize).toHaveBeenCalled();
  });
});
