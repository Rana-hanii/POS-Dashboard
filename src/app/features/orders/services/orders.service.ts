import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, timer } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { FakeWebSocketService } from '../../../core/mock/fake-websocket.service';
import type {
  KitchenDelayEvent,
  OrderNewEvent,
  OrderStatusEvent,
  PriorityChangedEvent,
} from '../../../core/mock/fake-websocket.service';
import { adaptOrder } from '../adapters/orders.adapter';
import type { OrderDto } from '../dto/orders.dto';
import type { CreateOrderPayload, Order, OrderFilters, OrderStatus, SortOption } from '../models/orders.model';
import { OrdersRepository } from '../repositories/orders.repository';
import { OrdersStore } from '../store/orders.store';
import { KitchenStore } from '../../kitchen/store/kitchen.store';

const POLL_INTERVAL_MS = 30_000;

/**
 * OrdersService — orchestration layer.
 *
 * Responsibilities:
 *  1. Bootstrap: initial load + polling every 30 s
 *  2. WebSocket: subscribe to FakeWebSocketService events → mutate store
 *  3. Search debounce: Subject + debounceTime(300) → store update
 *  4. User actions: advance status, cancel, select
 *
 * Uses RxJS only where truly async (polling, WS, debounce).
 * All synchronous state reads/writes go through OrdersStore signals.
 */
@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly store        = inject(OrdersStore);
  private readonly repo         = inject(OrdersRepository);
  private readonly fakeWs       = inject(FakeWebSocketService);
  private readonly kitchenStore = inject(KitchenStore);
  private readonly destroyRef   = inject(DestroyRef);

  private readonly searchSubject = new Subject<string>();
  private initialized = false;

  constructor() {
    // Debounced search: update store only after 300 ms of inactivity
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(query => this.store.setSearchQuery(query));
  }

  // ── Public API ───────────────────────────────────────────────────────────

  initialize(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.loadOrders();
    this.startPolling();
    this.subscribeToWebSocket();
  }

  destroy(): void {
    this.initialized = false;
  }

  setSearchQuery(query: string): void {
    this.searchSubject.next(query);
  }

  setFilter<K extends keyof OrderFilters>(key: K, value: OrderFilters[K]): void {
    this.store.setFilter(key, value);
  }

  setSort(sort: SortOption): void {
    this.store.setSort(sort);
  }

  resetFilters(): void {
    this.store.resetFilters();
  }

  selectOrder(id: string | null): void {
    this.store.selectOrder(id);
  }

  refresh(): void {
    this.loadOrders();
  }

  advanceStatus(orderId: string): void {
    const nextStatus = this.store.nextStatus(orderId);
    if (!nextStatus) return;

    // Optimistic update
    this.store.markUpdating(orderId);
    this.store.updateOrderStatus(orderId, nextStatus);
    this.announceStatusChange(orderId, nextStatus);

    this.repo.patchStatus(orderId, nextStatus).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (updated) => {
        this.store.patchOrder(updated);
        this.store.unmarkUpdating(orderId);
      },
      error: () => {
        // Revert: reload orders to recover consistent state
        this.store.unmarkUpdating(orderId);
        this.loadOrders();
      },
    });
  }

  openAddOrderModal(): void  { this.store.openAddOrderModal();  }
  closeAddOrderModal(): void { this.store.closeAddOrderModal(); }

  createOrder(payload: CreateOrderPayload): void {
    // When kitchen is overloaded, auto-escalate new orders to 'priority' unless already higher.
    const effectivePayload: CreateOrderPayload =
      this.kitchenStore.isOverloaded() && payload.priority === 'normal'
        ? { ...payload, priority: 'priority' }
        : payload;

    this.repo.createOrder(effectivePayload).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (order) => {
        this.store.prependOrder(order);
        this.store.closeAddOrderModal();
        this.store.selectOrder(order.id); // auto-open drawer → AI panel starts immediately

        const escalated = this.kitchenStore.isOverloaded() && payload.priority === 'normal';
        const msg = escalated
          ? `Order #${order.orderNumber} created for ${order.customerName} — priority escalated (kitchen overloaded).`
          : `Order #${order.orderNumber} created for ${order.customerName}.`;
        this.store.setAnnouncement(msg);
      },
    });
  }

  triggerRandomOrder(): void {
    this.repo.triggerRandomOrder().pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (order) => {
        this.store.prependOrder(order);
        this.store.setAnnouncement(`New order #${order.orderNumber} added.`);
      },
    });
  }

  cancelOrder(orderId: string): void {
    this.store.markUpdating(orderId);

    this.repo.cancelOrder(orderId).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (updated) => {
        this.store.patchOrder(updated);
        this.store.unmarkUpdating(orderId);
        this.store.setAnnouncement(`Order #${updated.orderNumber} cancelled.`);
        if (this.store.selectedOrderId() === orderId) {
          this.store.selectOrder(null);
        }
      },
      error: () => {
        this.store.unmarkUpdating(orderId);
      },
    });
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  private loadOrders(): void {
    this.store.setLoading(true);
    this.store.setError(false);

    this.repo.getOrders().pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (orders) => {
        this.store.setOrders(orders);
        this.store.setLoading(false);
      },
      error: () => {
        // Offline fallback: serve stale data from IDB cache
        this.repo.getCachedOrders().pipe(
          takeUntilDestroyed(this.destroyRef),
        ).subscribe({
          next: (cached) => {
            if (cached && cached.length > 0) {
              this.store.setOrders(cached);
              this.store.setStale(true);
            } else {
              this.store.setError(true);
            }
            this.store.setLoading(false);
          },
          error: () => {
            this.store.setLoading(false);
            this.store.setError(true);
          },
        });
      },
    });
  }

  private startPolling(): void {
    timer(POLL_INTERVAL_MS, POLL_INTERVAL_MS).pipe(
      switchMap(() => this.repo.getOrders()),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (orders) => this.store.setOrders(orders),
    });
  }

  private subscribeToWebSocket(): void {
    this.fakeWs.events$.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(event => {
      switch (event.type) {
        case 'order.status_changed':
          this.handleStatusChanged(event);
          break;
        case 'order.new':
          this.handleNewOrder(event);
          break;
        case 'order.kitchen_delay':
          this.handleKitchenDelay(event);
          break;
        case 'order.priority_changed':
          this.handlePriorityChanged(event);
          break;
      }
    });
  }

  private handleStatusChanged(event: OrderStatusEvent): void {
    this.store.updateOrderStatus(event.orderId, event.newStatus);
    this.store.setAnnouncement(
      `Order #${event.orderNumber} moved from ${event.previousStatus} to ${event.newStatus}.`,
    );
  }

  private handleNewOrder(event: OrderNewEvent): void {
    const order = this.adaptMockOrder(event.order);
    this.store.prependOrder(order);
    this.store.setAnnouncement(
      `New order #${event.order.orderNumber} received.`,
    );
  }

  private handleKitchenDelay(event: KitchenDelayEvent): void {
    this.store.updateOrderDelay(event.orderId, event.delayMinutes);
    this.store.setAnnouncement(
      `Order #${event.orderNumber} has a kitchen delay of ${event.delayMinutes} min.`,
    );
  }

  private handlePriorityChanged(event: PriorityChangedEvent): void {
    this.store.updateOrderPriority(event.orderId, event.newPriority);
    this.store.setAnnouncement(
      `Order #${event.orderNumber} escalated to ${event.newPriority}.`,
    );
  }

  private announceStatusChange(orderId: string, status: OrderStatus): void {
    const order = this.store.orders().find(o => o.id === orderId);
    if (order) {
      this.store.setAnnouncement(`Order #${order.orderNumber} advanced to ${status}.`);
    }
  }

  /**
   * Convert a MockOrder (from WS new-order event) to domain Order.
   * MockOrder.type maps to OrderDto.type; all other fields are compatible.
   */
  private adaptMockOrder(mock: unknown): Order {
    return adaptOrder(mock as OrderDto);
  }
}
