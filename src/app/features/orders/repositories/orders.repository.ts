import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { from, Observable, map, switchMap, tap } from 'rxjs';
import { adaptOrder, adaptOrders } from '../adapters/orders.adapter';
import type { OrderDto, OrdersResponseDto } from '../dto/orders.dto';
import type {
  CreateOrderPayload,
  Order,
  OrderStatus,
  OrderFilters,
  SortOption,
} from '../models/orders.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'orders-cache';
const CACHE_KEY   = 'orders-list';

export interface GetOrdersOptions {
  readonly filters?: OrderFilters;
  readonly sort?: SortOption;
  readonly search?: string;
}

/**
 * OrdersRepository — sole HTTP layer for the orders feature.
 *
 * Returns domain models (via adapter). Components and services never
 * touch DTOs or raw API responses directly.
 *
 * Cache strategy:
 *   GET /api/orders → success: write to IDB orders-cache (5 min TTL)
 *                   → offline error: return stale data from IDB (null throws)
 */
@Injectable({ providedIn: 'root' })
export class OrdersRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getOrders(options: GetOrdersOptions = {}): Observable<Order[]> {
    let params = new HttpParams();

    if (options.filters?.channel)  params = params.set('channel',  options.filters.channel  as string);
    if (options.filters?.priority) params = params.set('priority', options.filters.priority as string);
    if (options.filters?.cashier)  params = params.set('cashier',  options.filters.cashier);
    if (options.search)            params = params.set('search',   options.search);
    if (options.sort)              params = params.set('sort',     options.sort);

    return this.http
      .get<OrdersResponseDto>('/api/orders', { params })
      .pipe(
        map(res => adaptOrders(res.orders)),
        tap(orders => {
          // Write-behind: persist to IDB after successful fetch (non-blocking)
          void this.cache.put(CACHE_STORE, CACHE_KEY, orders, CACHE_TTL.ORDERS);
        }),
      );
  }

  /** Read orders from IDB cache (used when offline). Returns null if not cached. */
  getCachedOrders(): Observable<Order[] | null> {
    return from(this.cache.get<Order[]>(CACHE_STORE, CACHE_KEY));
  }

  getOrderById(id: string): Observable<Order> {
    return this.http
      .get<OrderDto>(`/api/orders/${id}`)
      .pipe(map(adaptOrder));
  }

  patchStatus(id: string, status: OrderStatus): Observable<Order> {
    return this.http
      .patch<OrderDto>(`/api/orders/${id}/status`, { status })
      .pipe(map(adaptOrder));
  }

  cancelOrder(id: string): Observable<Order> {
    return this.http
      .post<OrderDto>(`/api/orders/${id}/cancel`, {})
      .pipe(map(adaptOrder));
  }

  triggerRandomOrder(): Observable<Order> {
    return this.http
      .post<OrderDto>('/api/orders/random', {})
      .pipe(map(adaptOrder));
  }

  createOrder(payload: CreateOrderPayload): Observable<Order> {
    const body = {
      customerName: payload.customerName,
      phoneNumber:  payload.phoneNumber,
      type:         payload.channel,
      priority:     payload.priority,
      tableNumber:  payload.tableNumber,
      items:        payload.items.map(i => ({
        name:      i.name,
        quantity:  i.quantity,
        unitPrice: i.unitPriceCents,
      })),
    };
    return this.http
      .post<OrderDto>('/api/orders', body)
      .pipe(map(adaptOrder));
  }

  /** Invalidate the orders list cache (call after mutation). */
  invalidateCache(): Observable<void> {
    return from(this.cache.invalidate(CACHE_STORE, CACHE_KEY));
  }
}
