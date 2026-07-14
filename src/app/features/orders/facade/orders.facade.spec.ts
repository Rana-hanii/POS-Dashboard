import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OrdersFacade } from './orders.facade';
import { OrdersStore } from '../store/orders.store';
import { OrdersService } from '../services/orders.service';

describe('OrdersFacade', () => {
  let facade: OrdersFacade;
  const service = {
    initialize: vi.fn(),
    refresh: vi.fn(),
    setSearchQuery: vi.fn(),
    setFilter: vi.fn(),
    setSort: vi.fn(),
    resetFilters: vi.fn(),
    selectOrder: vi.fn(),
    openAddOrderModal: vi.fn(),
    closeAddOrderModal: vi.fn(),
    createOrder: vi.fn(),
    triggerRandomOrder: vi.fn(),
    advanceStatus: vi.fn(),
    cancelOrder: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        OrdersStore,
        { provide: OrdersService, useValue: service },
      ],
    });
    facade = TestBed.inject(OrdersFacade);
  });

  it('should expose store loading signal', () => {
    expect(facade.isLoading()).toBeDefined();
  });

  it('initialize should delegate to OrdersService', () => {
    facade.initialize();
    expect(service.initialize).toHaveBeenCalledTimes(1);
  });

  it('advanceStatus should delegate to OrdersService', () => {
    facade.advanceStatus('ord-001');
    expect(service.advanceStatus).toHaveBeenCalledWith('ord-001');
  });
});
