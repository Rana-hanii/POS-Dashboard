import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { KitchenRepository } from './kitchen.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { KitchenEventsHistoryDto, KitchenOverviewDto, KitchenQueueDto } from '../dto/kitchen.dto';

const makeOverviewDto = (): KitchenOverviewDto => ({
  status: 'normal',
  loadPercent: 40,
  activeChefs: 5,
  activeOrders: 8,
  delayedOrders: 1,
  avgPrepTimeMinutes: 12,
  efficiency: 90,
  throughputPerHour: 20,
  stations: [{
    id: 'grill', name: 'Grill', capacity: 10, currentLoad: 4, utilizationPercent: 40,
    status: 'busy', avgPrepTimeMinutes: 10, completedToday: 30, activeOrderIds: ['o1'],
  }],
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('KitchenRepository', () => {
  let repo: KitchenRepository;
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
    repo = TestBed.inject(KitchenRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getOverview ───────────────────────────────────────────────────────────────

  it('getOverview should GET /api/kitchen/overview and adapt stations', () => {
    let result: { stations: { id: string }[] } | undefined;
    repo.getOverview().subscribe(r => (result = r as never));

    const req = httpMock.expectOne('/api/kitchen/overview');
    expect(req.request.method).toBe('GET');
    req.flush(makeOverviewDto());

    expect(result?.stations[0].id).toBe('grill');
  });

  it('getOverview should coerce an unknown status to a valid fallback', () => {
    let result: { status: string } | undefined;
    repo.getOverview().subscribe(r => (result = r as never));

    httpMock.expectOne('/api/kitchen/overview').flush({ ...makeOverviewDto(), status: 'unknown-status' });

    expect(result?.status).toBe('normal');
  });

  // ── getQueue ──────────────────────────────────────────────────────────────────

  it('getQueue should GET /api/kitchen/queue and adapt each queue item', () => {
    const dto: KitchenQueueDto = {
      queue: [{
        orderId: 'o1', orderNumber: 10, priority: 'high', stationId: 'fryer',
        estimatedCompletionAt: '2026-01-01T00:10:00.000Z', waitingMinutes: 5,
        hasDelay: false, delayMinutes: 0, tableNumber: 'T5', customerName: 'Sam',
        orderType: 'dine-in', items: [], createdAt: '2026-01-01T00:00:00.000Z',
      }],
    };
    let result: unknown;
    repo.getQueue().subscribe(r => (result = r));

    httpMock.expectOne('/api/kitchen/queue').flush(dto);

    expect(result).toEqual([{
      orderId: 'o1', orderNumber: 10, priority: 'high', stationId: 'fryer',
      estimatedCompletionAt: '2026-01-01T00:10:00.000Z', waitingMinutes: 5,
      hasDelay: false, delayMinutes: 0, tableNumber: 'T5', customerName: 'Sam',
      orderType: 'dine-in', items: [], createdAt: '2026-01-01T00:00:00.000Z',
    }]);
  });

  // ── getEventsHistory ──────────────────────────────────────────────────────────

  it('getEventsHistory should GET /api/kitchen/events/history and adapt each event', () => {
    const dto: KitchenEventsHistoryDto = {
      events: [{ id: 'e1', type: 'order.completed', message: 'Order done', severity: 'success', timestamp: '2026-01-01T00:00:00.000Z' }],
    };
    let result: unknown;
    repo.getEventsHistory().subscribe(r => (result = r));

    httpMock.expectOne('/api/kitchen/events/history').flush(dto);

    expect(result).toEqual([{
      id: 'e1', type: 'order.completed', message: 'Order done', severity: 'success',
      stationId: undefined, timestamp: '2026-01-01T00:00:00.000Z',
    }]);
  });

  // ── completeOrder ─────────────────────────────────────────────────────────────

  it('completeOrder should POST /api/kitchen/orders/:id/complete', () => {
    repo.completeOrder('o1').subscribe();

    const req = httpMock.expectOne('/api/kitchen/orders/o1/complete');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  // ── simulateStation ───────────────────────────────────────────────────────────

  it('simulateStation should POST /api/kitchen/stations/:id/simulate with the action body', () => {
    repo.simulateStation('grill', 'overload').subscribe();

    const req = httpMock.expectOne('/api/kitchen/stations/grill/simulate');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ action: 'overload' });
    req.flush({});
  });

  // ── Cache write-behind / fallback ────────────────────────────────────────────

  it('getOverview should write the adapted overview to the kitchen-cache store', () => {
    repo.getOverview().subscribe();
    httpMock.expectOne('/api/kitchen/overview').flush(makeOverviewDto());

    expect(cacheSpy.put).toHaveBeenCalledWith('kitchen-cache', 'overview', expect.any(Object), expect.any(Number));
  });

  it('getCachedOverview should read from the kitchen-cache store', async () => {
    const cached = { loadPercent: 10 } as unknown;
    cacheSpy.get.mockResolvedValue(cached);
    let result: unknown;
    repo.getCachedOverview().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('kitchen-cache', 'overview');
    expect(result).toBe(cached);
  });

  it('getCachedQueue should read from the kitchen-cache store', async () => {
    cacheSpy.get.mockResolvedValue([]);
    let result: unknown;
    repo.getCachedQueue().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('kitchen-cache', 'queue');
    expect(result).toEqual([]);
  });
});
