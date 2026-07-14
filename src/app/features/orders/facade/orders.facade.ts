import { inject, Injectable } from '@angular/core';
import { OrdersService } from '../services/orders.service';
import { OrdersStore } from '../store/orders.store';
import type { CreateOrderPayload, OrderFilters, SortOption } from '../models/orders.model';

/**
 * OrdersFacade — the ONLY injectable surface for components in the orders feature.
 *
 * Components read state via signals and dispatch actions via methods.
 * No component ever knows about the store, service, or repository directly.
 */
@Injectable({ providedIn: 'root' })
export class OrdersFacade {
  private readonly store   = inject(OrdersStore);
  private readonly service = inject(OrdersService);

  // ── State ────────────────────────────────────────────────────────────────

  readonly isLoading        = this.store.isLoading;
  readonly hasError         = this.store.hasError;
  readonly isConnected      = this.store.isConnected;
  readonly searchQuery      = this.store.searchQuery;
  readonly filters          = this.store.filters;
  readonly sort             = this.store.sort;
  readonly hasActiveFilters = this.store.hasActiveFilters;
  readonly kanbanColumns    = this.store.kanbanColumns;
  readonly orders           = this.store.orders;
  readonly selectedOrder    = this.store.selectedOrder;
  readonly activeCount      = this.store.activeCount;
  readonly cashierList      = this.store.cashierList;
  readonly lastAnnouncement = this.store.lastAnnouncement;
  readonly updatingOrderIds    = this.store.updatingOrderIds;
  readonly isAddOrderModalOpen = this.store.isAddOrderModalOpen;

  // ── Lifecycle ────────────────────────────────────────────────────────────

  initialize(): void {
    this.service.initialize();
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  refresh(): void {
    this.service.refresh();
  }

  setSearchQuery(query: string): void {
    this.service.setSearchQuery(query);
  }

  setFilter<K extends keyof OrderFilters>(key: K, value: OrderFilters[K]): void {
    this.service.setFilter(key, value);
  }

  setSort(sort: SortOption): void {
    this.service.setSort(sort);
  }

  resetFilters(): void {
    this.service.resetFilters();
  }

  selectOrder(id: string | null): void {
    this.service.selectOrder(id);
  }

  openAddOrderModal(): void  { this.service.openAddOrderModal();  }
  closeAddOrderModal(): void { this.service.closeAddOrderModal(); }

  createOrder(payload: CreateOrderPayload): void {
    this.service.createOrder(payload);
  }

  triggerRandomOrder(): void {
    this.service.triggerRandomOrder();
  }

  advanceStatus(orderId: string): void {
    this.service.advanceStatus(orderId);
  }

  cancelOrder(orderId: string): void {
    this.service.cancelOrder(orderId);
  }
}
