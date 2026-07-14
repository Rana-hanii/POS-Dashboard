import { TestBed } from '@angular/core/testing';
import { KitchenStore } from './kitchen.store';
import type { KitchenOverview, KitchenQueueItem } from '../models/kitchen.model';

const MOCK_OVERVIEW: KitchenOverview = {
  status: 'normal',
  loadPercent: 65,
  activeChefs: 4,
  activeOrders: 12,
  delayedOrders: 1,
  avgPrepTimeMinutes: 12,
  efficiency: 88,
  throughputPerHour: 42,
  updatedAt: new Date().toISOString(),
  stations: [
    {
      id: 'grill',
      name: 'Grill',
      utilizationPercent: 70,
      currentLoad: 7,
      capacity: 10,
      status: 'busy',
      avgPrepTimeMinutes: 10,
      completedToday: 24,
      activeOrderIds: ['o1'],
    },
  ],
};

const MOCK_QUEUE: KitchenQueueItem[] = [
  {
    orderId: 'o1',
    orderNumber: 101,
    stationId: 'grill',
    waitingMinutes: 8,
    hasDelay: true,
    delayMinutes: 3,
    priority: 'normal',
    estimatedCompletionAt: new Date().toISOString(),
    tableNumber: 'T4',
    customerName: 'Alex',
    orderType: 'dine-in',
    items: [{ id: 'i1', name: 'Burger', quantity: 2, completed: false }],
    createdAt: new Date().toISOString(),
  },
];

describe('KitchenStore', () => {
  let store: KitchenStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(KitchenStore);
  });

  it('should start in loading state', () => {
    expect(store.isLoading()).toBe(true);
  });

  it('setOverview should hydrate overview and clear loading', () => {
    store.setOverview(MOCK_OVERVIEW);
    expect(store.overview()).toEqual(MOCK_OVERVIEW);
    expect(store.isLoading()).toBe(false);
    expect(store.hasError()).toBe(false);
  });

  it('isOverloaded should be true when loadPercent >= threshold', () => {
    store.setOverview({ ...MOCK_OVERVIEW, loadPercent: 95 });
    expect(store.isOverloaded()).toBe(true);
  });

  it('lateOrdersCount should count delayed queue items', () => {
    store.setQueue(MOCK_QUEUE);
    expect(store.lateOrdersCount()).toBe(1);
  });

  it('getStation should return memoised station signal', () => {
    store.setOverview(MOCK_OVERVIEW);
    const station = store.getStation('grill');
    expect(station()?.name).toBe('Grill');
  });
});
