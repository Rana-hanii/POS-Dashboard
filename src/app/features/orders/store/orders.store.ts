import { computed, Injectable, signal } from '@angular/core';
import type {
  KanbanColumn,
  Order,
  OrderChannel,
  OrderFilters,
  OrderPriority,
  OrderStatus,
  SortOption,
} from '../models/orders.model';
import { DEFAULT_FILTERS, KANBAN_COLUMNS, NEXT_STATUS } from '../models/orders.model';

/**
 * OrdersStore — single source of truth for the Live Orders Workspace.
 *
 * All mutable state is private; public surface is read-only signals.
 * Heavy derived state is memoised via computed() — Angular only re-evaluates
 * when its reactive dependencies change.
 */
@Injectable({ providedIn: 'root' })
export class OrdersStore {

  // ── Private writable state ──────────────────────────────────────────────

  private readonly _orders           = signal<Order[]>([]);
  private readonly _selectedOrderId  = signal<string | null>(null);
  private readonly _searchQuery      = signal('');
  private readonly _filters          = signal<OrderFilters>(DEFAULT_FILTERS);
  private readonly _sort             = signal<SortOption>('newest');
  private readonly _isLoading        = signal(false);
  private readonly _hasError         = signal(false);
  private readonly _isConnected      = signal(true);
  private readonly _updatingOrderIds  = signal<ReadonlySet<string>>(new Set());
  private readonly _lastAnnouncement  = signal('');
  private readonly _isAddOrderOpen    = signal(false);
  private readonly _isStale           = signal(false); // true when serving cached data

  // ── Public read-only signals ────────────────────────────────────────────

  readonly orders           = this._orders.asReadonly();
  readonly selectedOrderId  = this._selectedOrderId.asReadonly();
  readonly searchQuery      = this._searchQuery.asReadonly();
  readonly filters          = this._filters.asReadonly();
  readonly sort             = this._sort.asReadonly();
  readonly isLoading        = this._isLoading.asReadonly();
  readonly hasError         = this._hasError.asReadonly();
  readonly isConnected      = this._isConnected.asReadonly();
  readonly isStale          = this._isStale.asReadonly();
  readonly updatingOrderIds    = this._updatingOrderIds.asReadonly();
  readonly lastAnnouncement    = this._lastAnnouncement.asReadonly();
  readonly isAddOrderModalOpen = this._isAddOrderOpen.asReadonly();

  // ── Computed signals ────────────────────────────────────────────────────

  readonly filteredOrders = computed<Order[]>(() => {
    const orders  = this._orders();
    const query   = this._searchQuery().toLowerCase().trim();
    const filters = this._filters();
    const sort    = this._sort();

    let result = orders;

    // Search
    if (query) {
      result = result.filter(o =>
        String(o.orderNumber).includes(query) ||
        o.customerName.toLowerCase().includes(query) ||
        (o.phoneNumber?.toLowerCase().includes(query) ?? false) ||
        o.tableNumber.toLowerCase().includes(query),
      );
    }

    // Filters
    if (filters.channel)  result = result.filter(o => o.channel  === filters.channel);
    if (filters.priority) result = result.filter(o => o.priority === filters.priority);
    if (filters.cashier)  result = result.filter(o => o.serverName === filters.cashier);

    // Sort
    return [...result].sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt);
        case 'priority': {
          const rank: Record<OrderPriority, number> = { vip: 0, priority: 1, normal: 2 };
          return (rank[a.priority] ?? 2) - (rank[b.priority] ?? 2);
        }
        case 'waiting-time':
          return a.createdAt.localeCompare(b.createdAt);
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  });

  readonly kanbanColumns = computed<KanbanColumn[]>(() =>
    KANBAN_COLUMNS.map(col => ({
      ...col,
      orders: this.filteredOrders().filter(o => o.status === col.status),
    })),
  );

  readonly selectedOrder = computed<Order | null>(() =>
    this._orders().find(o => o.id === this._selectedOrderId()) ?? null,
  );

  readonly activeCount = computed<number>(() =>
    this._orders().filter(o => o.status !== 'completed').length,
  );

  readonly columnCounts = computed<Record<OrderStatus, number>>(() => {
    const counts: Record<OrderStatus, number> = {
      'new': 0, 'in-progress': 0, 'ready': 0, 'delivered': 0, 'completed': 0,
    };
    for (const o of this._orders()) {
      counts[o.status] = (counts[o.status] ?? 0) + 1;
    }
    return counts;
  });

  readonly cashierList = computed<string[]>(() =>
    [...new Set(this._orders().map(o => o.serverName))].sort(),
  );

  readonly hasActiveFilters = computed<boolean>(() => {
    const f = this._filters();
    return f.channel !== null || f.priority !== null || f.cashier !== null || this._searchQuery() !== '';
  });

  // ── Mutators ────────────────────────────────────────────────────────────

  setOrders(orders: Order[]): void {
    this._orders.set(orders);
  }

  setLoading(loading: boolean): void {
    this._isLoading.set(loading);
  }

  setError(hasError: boolean): void {
    this._hasError.set(hasError);
  }

  setConnected(connected: boolean): void {
    this._isConnected.set(connected);
  }

  setStale(isStale: boolean): void {
    this._isStale.set(isStale);
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  setFilters(filters: Partial<OrderFilters>): void {
    this._filters.update(prev => ({ ...prev, ...filters }));
  }

  setFilter<K extends keyof OrderFilters>(key: K, value: OrderFilters[K]): void {
    this._filters.update(prev => ({ ...prev, [key]: value }));
  }

  resetFilters(): void {
    this._filters.set(DEFAULT_FILTERS);
    this._searchQuery.set('');
  }

  setSort(sort: SortOption): void {
    this._sort.set(sort);
  }

  selectOrder(id: string | null): void {
    this._selectedOrderId.set(id);
  }

  setAnnouncement(text: string): void {
    this._lastAnnouncement.set(text);
  }

  openAddOrderModal(): void  { this._isAddOrderOpen.set(true);  }
  closeAddOrderModal(): void { this._isAddOrderOpen.set(false); }

  // ── Order-level mutations ────────────────────────────────────────────────

  prependOrder(order: Order): void {
    this._orders.update(prev => [order, ...prev]);
  }

  updateOrderStatus(id: string, status: OrderStatus): void {
    this._orders.update(orders =>
      orders.map(o =>
        o.id === id ? { ...o, status, updatedAt: new Date().toISOString() } : o,
      ),
    );
  }

  updateOrderPriority(id: string, priority: OrderPriority): void {
    this._orders.update(orders =>
      orders.map(o =>
        o.id === id ? { ...o, priority, updatedAt: new Date().toISOString() } : o,
      ),
    );
  }

  updateOrderDelay(id: string, kitchenDelayMinutes: number): void {
    this._orders.update(orders =>
      orders.map(o =>
        o.id === id ? { ...o, kitchenDelayMinutes, updatedAt: new Date().toISOString() } : o,
      ),
    );
  }

  patchOrder(updated: Order): void {
    this._orders.update(orders =>
      orders.map(o => o.id === updated.id ? updated : o),
    );
  }

  markUpdating(id: string): void {
    this._updatingOrderIds.update(set => new Set([...set, id]));
  }

  unmarkUpdating(id: string): void {
    this._updatingOrderIds.update(set => {
      const next = new Set(set);
      next.delete(id);
      return next;
    });
  }

  isUpdating(id: string): boolean {
    return this._updatingOrderIds().has(id);
  }

  nextStatus(id: string): OrderStatus | null {
    const order = this._orders().find(o => o.id === id);
    return order ? NEXT_STATUS[order.status] : null;
  }
}
