import { TestBed } from '@angular/core/testing';
import { OrdersStore } from './orders.store';
import type { Order, OrderStatus, OrderPriority } from '../models/orders.model';

// ── Test factory ───────────────────────────────────────────────────────────────

const makeOrder = (overrides: Partial<Order> = {}): Order => ({
  id:           'order-1',
  orderNumber:  101,
  status:       'new',
  channel:      'dine-in',
  priority:     'normal',
  tableNumber:  'T1',
  customerName: 'Alice',
  serverName:   'Bob',
  items:        [],
  subtotalCents: 5000,
  taxCents:      425,
  serviceChargeCents: 0,
  totalCents:    5425,
  createdAt:    '2024-01-01T10:00:00.000Z',
  updatedAt:    '2024-01-01T10:00:00.000Z',
  ...overrides,
} as Order);

const ORDERS: Order[] = [
  makeOrder({ id: 'o1', orderNumber: 1, status: 'new',        priority: 'normal',   channel: 'dine-in',  serverName: 'Alice', customerName: 'Charlie', createdAt: '2024-01-01T09:00:00Z', updatedAt: '2024-01-01T09:00:00Z' }),
  makeOrder({ id: 'o2', orderNumber: 2, status: 'in-progress',priority: 'priority', channel: 'takeaway', serverName: 'Bob',   customerName: 'Dave',    createdAt: '2024-01-01T10:00:00Z', updatedAt: '2024-01-01T10:00:00Z' }),
  makeOrder({ id: 'o3', orderNumber: 3, status: 'ready',      priority: 'vip',      channel: 'dine-in',  serverName: 'Alice', customerName: 'Eve',     createdAt: '2024-01-01T11:00:00Z', updatedAt: '2024-01-01T11:00:00Z' }),
  makeOrder({ id: 'o4', orderNumber: 4, status: 'completed',  priority: 'normal',   channel: 'delivery', serverName: 'Carol', customerName: 'Frank',   createdAt: '2024-01-01T08:00:00Z', updatedAt: '2024-01-01T08:00:00Z' }),
];

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('OrdersStore', () => {
  let store: OrdersStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(OrdersStore);
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it('should start with empty orders', () => {
    expect(store.orders()).toEqual([]);
    expect(store.filteredOrders()).toEqual([]);
  });

  it('should start with isLoading=false, hasError=false', () => {
    expect(store.isLoading()).toBe(false);
    expect(store.hasError()).toBe(false);
  });

  it('should start with no selected order', () => {
    expect(store.selectedOrderId()).toBeNull();
    expect(store.selectedOrder()).toBeNull();
  });

  it('should start with activeCount=0', () => {
    expect(store.activeCount()).toBe(0);
  });

  // ── setOrders ──────────────────────────────────────────────────────────────

  it('setOrders should replace the order list', () => {
    store.setOrders(ORDERS);
    expect(store.orders()).toEqual(ORDERS);
  });

  // ── activeCount ────────────────────────────────────────────────────────────

  it('activeCount should exclude completed orders', () => {
    store.setOrders(ORDERS);
    // o1(new), o2(in-progress), o3(ready) = 3; o4(completed) excluded
    expect(store.activeCount()).toBe(3);
  });

  // ── filteredOrders — search ────────────────────────────────────────────────

  it('search by orderNumber should filter correctly', () => {
    store.setOrders(ORDERS);
    store.setSearchQuery('101');
    // 101 doesn't match any order in ORDERS (orderNumbers are 1-4), expect 0
    expect(store.filteredOrders().length).toBe(0);
  });

  it('search by customerName should be case-insensitive', () => {
    store.setOrders(ORDERS);
    store.setSearchQuery('charlie');
    expect(store.filteredOrders().length).toBe(1);
    expect(store.filteredOrders()[0].id).toBe('o1');
  });

  it('empty search should return all orders', () => {
    store.setOrders(ORDERS);
    store.setSearchQuery('');
    expect(store.filteredOrders().length).toBe(ORDERS.length);
  });

  // ── filteredOrders — channel filter ────────────────────────────────────────

  it('channel filter should narrow results', () => {
    store.setOrders(ORDERS);
    store.setFilter('channel', 'takeaway');
    expect(store.filteredOrders().every(o => o.channel === 'takeaway')).toBe(true);
    expect(store.filteredOrders().length).toBe(1);
  });

  it('null channel filter should show all', () => {
    store.setOrders(ORDERS);
    store.setFilter('channel', null);
    expect(store.filteredOrders().length).toBe(ORDERS.length);
  });

  // ── filteredOrders — sort ──────────────────────────────────────────────────

  it('sort=newest should order by createdAt descending', () => {
    store.setOrders(ORDERS);
    store.setSort('newest');
    const sorted = store.filteredOrders();
    expect(sorted[0].id).toBe('o3'); // latest timestamp
  });

  it('sort=oldest should order by createdAt ascending', () => {
    store.setOrders(ORDERS);
    store.setSort('oldest');
    const sorted = store.filteredOrders();
    expect(sorted[0].id).toBe('o4'); // earliest timestamp
  });

  it('sort=priority should put vip first', () => {
    store.setOrders(ORDERS);
    store.setSort('priority');
    const sorted = store.filteredOrders();
    expect(sorted[0].priority).toBe('vip');
  });

  // ── columnCounts ───────────────────────────────────────────────────────────

  it('columnCounts should tally orders by status', () => {
    store.setOrders(ORDERS);
    const counts = store.columnCounts();
    expect(counts['new']).toBe(1);
    expect(counts['in-progress']).toBe(1);
    expect(counts['ready']).toBe(1);
    expect(counts['completed']).toBe(1);
  });

  // ── selectedOrder ──────────────────────────────────────────────────────────

  it('selectedOrder should return the order matching selectedOrderId', () => {
    store.setOrders(ORDERS);
    store.selectOrder('o2');
    expect(store.selectedOrder()?.id).toBe('o2');
  });

  it('selectedOrder should return null when no id selected', () => {
    store.setOrders(ORDERS);
    store.selectOrder(null);
    expect(store.selectedOrder()).toBeNull();
  });

  // ── updateOrderStatus ──────────────────────────────────────────────────────

  it('updateOrderStatus should change status for the given id', () => {
    store.setOrders(ORDERS);
    store.updateOrderStatus('o1', 'in-progress');
    expect(store.orders().find(o => o.id === 'o1')!.status).toBe('in-progress');
  });

  it('updateOrderStatus should not affect other orders', () => {
    store.setOrders(ORDERS);
    store.updateOrderStatus('o1', 'ready');
    expect(store.orders().find(o => o.id === 'o2')!.status).toBe('in-progress');
  });

  // ── updateOrderPriority ────────────────────────────────────────────────────

  it('updateOrderPriority should change priority', () => {
    store.setOrders(ORDERS);
    store.updateOrderPriority('o1', 'vip');
    expect(store.orders().find(o => o.id === 'o1')!.priority).toBe('vip');
  });

  // ── prependOrder ───────────────────────────────────────────────────────────

  it('prependOrder should add the new order at the front', () => {
    store.setOrders([makeOrder({ id: 'existing' })]);
    store.prependOrder(makeOrder({ id: 'new' }));
    expect(store.orders()[0].id).toBe('new');
    expect(store.orders().length).toBe(2);
  });

  // ── markUpdating / unmarkUpdating ──────────────────────────────────────────

  it('markUpdating and unmarkUpdating should manage the updating set', () => {
    store.markUpdating('o1');
    expect(store.isUpdating('o1')).toBe(true);
    store.unmarkUpdating('o1');
    expect(store.isUpdating('o1')).toBe(false);
  });

  // ── resetFilters ───────────────────────────────────────────────────────────

  it('resetFilters should clear search and all filters', () => {
    store.setOrders(ORDERS);
    store.setSearchQuery('test');
    store.setFilter('channel', 'delivery');
    store.resetFilters();
    expect(store.searchQuery()).toBe('');
    expect(store.filters().channel).toBeNull();
    expect(store.hasActiveFilters()).toBe(false);
  });

  // ── cashierList ────────────────────────────────────────────────────────────

  it('cashierList should return unique sorted server names', () => {
    store.setOrders(ORDERS);
    const list = store.cashierList();
    expect(list).toEqual([...new Set(ORDERS.map(o => o.serverName))].sort());
  });

  // ── hasActiveFilters ───────────────────────────────────────────────────────

  it('hasActiveFilters should be false when no filters are set', () => {
    expect(store.hasActiveFilters()).toBe(false);
  });

  it('hasActiveFilters should be true when search query is set', () => {
    store.setSearchQuery('test');
    expect(store.hasActiveFilters()).toBe(true);
  });

  it('hasActiveFilters should be true when channel filter is set', () => {
    store.setFilter('channel', 'delivery');
    expect(store.hasActiveFilters()).toBe(true);
  });

  // ── nextStatus ─────────────────────────────────────────────────────────────

  it('nextStatus should return the next status in the workflow', () => {
    store.setOrders(ORDERS);
    expect(store.nextStatus('o1')).toBe('in-progress');
    expect(store.nextStatus('o3')).toBe('delivered');
  });

  it('nextStatus should return null for completed orders', () => {
    store.setOrders(ORDERS);
    expect(store.nextStatus('o4')).toBeNull();
  });
});
