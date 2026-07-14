import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { OrdersRepository } from './orders.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { OrderDto } from '../dto/orders.dto';
import type { CreateOrderPayload } from '../models/orders.model';

const makeOrderDto = (overrides: Partial<OrderDto> = {}): OrderDto => ({
  id: 'o1',
  orderNumber: 1,
  status: 'new',
  type: 'dine-in',
  priority: 'normal',
  tableNumber: 'T1',
  customerName: 'Sam',
  serverName: 'Alex',
  items: [{ id: 'i1', name: 'Burger', quantity: 2, unitPrice: 999, completed: false }],
  subtotalCents: 1998,
  taxCents: 200,
  serviceChargeCents: 100,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('OrdersRepository', () => {
  let repo: OrdersRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; invalidate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
      invalidate: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(OrdersRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getOrders ─────────────────────────────────────────────────────────────────

  it('getOrders should GET /api/orders, adapt items, and write to cache', () => {
    let result: unknown;
    repo.getOrders().subscribe(r => (result = r));

    const req = httpMock.expectOne(r => r.url === '/api/orders');
    expect(req.request.method).toBe('GET');
    req.flush({ orders: [makeOrderDto()], total: 1 });

    expect(result).toEqual([{
      id: 'o1', orderNumber: 1, status: 'new', channel: 'dine-in', priority: 'normal',
      tableNumber: 'T1', customerName: 'Sam', phoneNumber: undefined, serverName: 'Alex',
      items: [{ id: 'i1', name: 'Burger', quantity: 2, unitPriceCents: 999, notes: undefined, completed: false }],
      itemCount: 2, subtotalCents: 1998, taxCents: 200, serviceChargeCents: 100, totalCents: 2298,
      createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
      estimatedReadyAt: undefined, kitchenStartedAt: undefined, kitchenDelayMinutes: undefined,
      aiNote: undefined, isCancelled: undefined,
    }]);
    expect(cacheSpy.put).toHaveBeenCalledWith('orders-cache', 'orders-list', expect.any(Array), expect.any(Number));
  });

  it('getOrders should forward filters/search/sort as query params', () => {
    repo.getOrders({
      filters: { channel: 'takeaway', priority: 'priority', cashier: 'Alex' },
      search: 'burger',
      sort: 'newest',
    }).subscribe();

    const req = httpMock.expectOne(r => r.url === '/api/orders');
    expect(req.request.params.get('channel')).toBe('takeaway');
    expect(req.request.params.get('priority')).toBe('priority');
    expect(req.request.params.get('cashier')).toBe('Alex');
    expect(req.request.params.get('search')).toBe('burger');
    expect(req.request.params.get('sort')).toBe('newest');
    req.flush({ orders: [], total: 0 });
  });

  // ── getCachedOrders ───────────────────────────────────────────────────────────

  it('getCachedOrders should read from the orders-cache store', async () => {
    cacheSpy.get.mockResolvedValue([makeOrderDto()]);
    let result: unknown;
    repo.getCachedOrders().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('orders-cache', 'orders-list');
    expect(result).toEqual([makeOrderDto()]);
  });

  // ── getOrderById ──────────────────────────────────────────────────────────────

  it('getOrderById should GET /api/orders/:id and adapt the response', () => {
    let result: { id: string } | undefined;
    repo.getOrderById('o1').subscribe(r => (result = r as never));

    const req = httpMock.expectOne('/api/orders/o1');
    expect(req.request.method).toBe('GET');
    req.flush(makeOrderDto());

    expect(result?.id).toBe('o1');
  });

  // ── patchStatus ───────────────────────────────────────────────────────────────

  it('patchStatus should PATCH /api/orders/:id/status with the new status', () => {
    let result: { status: string } | undefined;
    repo.patchStatus('o1', 'in-progress').subscribe(r => (result = r as never));

    const req = httpMock.expectOne('/api/orders/o1/status');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'in-progress' });
    req.flush(makeOrderDto({ status: 'in-progress' }));

    expect(result?.status).toBe('in-progress');
  });

  // ── cancelOrder ───────────────────────────────────────────────────────────────

  it('cancelOrder should POST /api/orders/:id/cancel', () => {
    repo.cancelOrder('o1').subscribe();

    const req = httpMock.expectOne('/api/orders/o1/cancel');
    expect(req.request.method).toBe('POST');
    req.flush(makeOrderDto({ isCancelled: true }));
  });

  // ── triggerRandomOrder ────────────────────────────────────────────────────────

  it('triggerRandomOrder should POST /api/orders/random', () => {
    repo.triggerRandomOrder().subscribe();

    const req = httpMock.expectOne('/api/orders/random');
    expect(req.request.method).toBe('POST');
    req.flush(makeOrderDto());
  });

  // ── createOrder ───────────────────────────────────────────────────────────────

  it('createOrder should POST /api/orders with a mapped payload', () => {
    const payload: CreateOrderPayload = {
      customerName: 'Sam', phoneNumber: '555-1234', channel: 'dine-in', priority: 'normal',
      tableNumber: 'T1',
      items: [{ name: 'Burger', quantity: 2, unitPriceCents: 999 }],
    };
    repo.createOrder(payload).subscribe();

    const req = httpMock.expectOne('/api/orders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      customerName: 'Sam', phoneNumber: '555-1234', type: 'dine-in', priority: 'normal',
      tableNumber: 'T1',
      items: [{ name: 'Burger', quantity: 2, unitPrice: 999 }],
    });
    req.flush(makeOrderDto());
  });

  // ── invalidateCache ───────────────────────────────────────────────────────────

  it('invalidateCache should invalidate the orders-cache store', async () => {
    repo.invalidateCache().subscribe();
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.invalidate).toHaveBeenCalledWith('orders-cache', 'orders-list');
  });
});
