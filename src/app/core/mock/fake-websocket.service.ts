import { inject, Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { IS_BROWSER } from '../providers/app.tokens';
import {
  generateRandomOrder,
  mockDb,
  MockOrder,
  OrderPriority,
  OrderStatus,
  updateOrderDelay,
  updateOrderPriority,
  updateOrderStatus,
} from './mock-db';

// ── Event Interfaces ───────────────────────────────────────────────────────────

export interface OrderStatusEvent {
  readonly type: 'order.status_changed';
  readonly orderId: string;
  readonly orderNumber: number;
  readonly previousStatus: OrderStatus;
  readonly newStatus: OrderStatus;
  readonly tableNumber: string;
  readonly updatedAt: string;
}

export interface KitchenTicketEvent {
  readonly type: 'kitchen.ticket_updated';
  readonly orderId: string;
  readonly kitchenTimeSeconds: number;
}

export interface OrderNewEvent {
  readonly type: 'order.new';
  readonly order: MockOrder;
  readonly timestamp: string;
}

export interface KitchenDelayEvent {
  readonly type: 'order.kitchen_delay';
  readonly orderId: string;
  readonly orderNumber: number;
  readonly delayMinutes: number;
  readonly timestamp: string;
}

export interface PriorityChangedEvent {
  readonly type: 'order.priority_changed';
  readonly orderId: string;
  readonly orderNumber: number;
  readonly previousPriority: OrderPriority;
  readonly newPriority: OrderPriority;
  readonly timestamp: string;
}

export interface NotificationNewEvent {
  readonly type: 'notification.new';
  readonly notification: {
    readonly id: string;
    readonly title: string;
    readonly body: string;
    readonly type: 'info' | 'warning' | 'error' | 'success';
  };
  readonly timestamp: string;
}

// ── Kitchen WS event types ─────────────────────────────────────────────────────

export type KitchenStationId = 'grill' | 'fryer' | 'pizza' | 'salad' | 'drinks' | 'desserts';
export type KitchenStationStatus = 'idle' | 'busy' | 'overloaded' | 'offline' | 'maintenance';

export interface KitchenStationUpdateEvent {
  readonly type: 'kitchen.station_update';
  readonly stationId: KitchenStationId;
  readonly utilizationPercent: number;
  readonly currentLoad: number;
  readonly capacity: number;
  readonly status: KitchenStationStatus;
  readonly timestamp: string;
}

export interface KitchenCapacityAlertEvent {
  readonly type: 'kitchen.capacity_alert';
  readonly overallLoad: number;
  readonly criticalStations: KitchenStationId[];
  readonly timestamp: string;
}

export type OrderEvent =
  | OrderStatusEvent
  | KitchenTicketEvent
  | OrderNewEvent
  | KitchenDelayEvent
  | PriorityChangedEvent
  | KitchenStationUpdateEvent
  | KitchenCapacityAlertEvent
  | NotificationNewEvent;

// ── Status machine ─────────────────────────────────────────────────────────────

const NEXT_STATUS: Readonly<Record<OrderStatus, OrderStatus | null>> = {
  'new':         'in-progress',
  'in-progress': 'ready',
  'ready':       'delivered',
  'delivered':   'completed',
  'completed':   null,
};

// ── Kitchen station simulation state ──────────────────────────────────────────

const WS_STATIONS: { id: KitchenStationId; capacity: number; load: number }[] = [
  { id: 'grill',    capacity: 6, load: 5 },
  { id: 'fryer',    capacity: 4, load: 2 },
  { id: 'pizza',    capacity: 4, load: 1 },
  { id: 'salad',    capacity: 5, load: 3 },
  { id: 'drinks',   capacity: 8, load: 4 },
  { id: 'desserts', capacity: 3, load: 1 },
];

function wsStationStatus(load: number, capacity: number): KitchenStationStatus {
  const pct = load / capacity;
  if (pct === 0)  return 'idle';
  if (pct >= 0.9) return 'overloaded';
  return 'busy';
}

/**
 * FakeWebSocketService
 *
 * Simulates a real-time WebSocket connection by emitting realistic order
 * lifecycle events on randomised timers. Consumers subscribe via `events$`.
 *
 * SSR-safe: all timers are no-ops on the server (IS_BROWSER guard).
 *
 * Event schedule:
 *  - Status change        — every  5–10 s
 *  - New order            — every 45–90 s
 *  - Kitchen delay        — every 30–60 s
 *  - Priority change      — every 60–120 s
 *  - Kitchen station upd  — every  8–15 s
 *  - Kitchen capacity alt — every 45–90 s (conditional on load > 85%)
 */
@Injectable({ providedIn: 'root' })
export class FakeWebSocketService implements OnDestroy {
  private readonly isBrowser = inject(IS_BROWSER);
  private readonly subject   = new Subject<OrderEvent>();

  private statusTimerId:         ReturnType<typeof setTimeout> | null = null;
  private newOrderTimerId:       ReturnType<typeof setTimeout> | null = null;
  private delayTimerId:          ReturnType<typeof setTimeout> | null = null;
  private priorityTimerId:       ReturnType<typeof setTimeout> | null = null;
  private kitchenStationTimer:   ReturnType<typeof setTimeout> | null = null;
  private kitchenCapacityTimer:  ReturnType<typeof setTimeout> | null = null;
  private notificationTimer:     ReturnType<typeof setTimeout> | null = null;

  private notifCounter = 100;

  /** Observable stream of all order events. */
  readonly events$: Observable<OrderEvent> = this.subject.asObservable();

  constructor() {
    if (!this.isBrowser) return;
    this.start();
  }

  ngOnDestroy(): void {
    this.stop();
  }

  start(): void {
    this.scheduleStatusChange();
    this.scheduleNewOrder();
    this.scheduleKitchenDelay();
    this.schedulePriorityChange();
    this.scheduleKitchenStationUpdate();
    this.scheduleKitchenCapacityAlert();
    this.scheduleNotification();
  }

  stop(): void {
    [
      this.statusTimerId, this.newOrderTimerId, this.delayTimerId,
      this.priorityTimerId, this.kitchenStationTimer, this.kitchenCapacityTimer,
      this.notificationTimer,
    ].forEach(id => { if (id !== null) clearTimeout(id); });
    this.statusTimerId = this.newOrderTimerId = this.delayTimerId =
      this.priorityTimerId = this.kitchenStationTimer = this.kitchenCapacityTimer =
      this.notificationTimer = null;
  }

  // ── Status change (5–10 s) ───────────────────────────────────────────────

  private scheduleStatusChange(): void {
    const delayMs = 5_000 + Math.random() * 5_000;
    this.statusTimerId = setTimeout(() => {
      this.emitStatusChange();
      this.scheduleStatusChange();
    }, delayMs);
  }

  private emitStatusChange(): void {
    const progressable = mockDb.orders.filter(o => NEXT_STATUS[o.status] !== null);
    if (progressable.length === 0) return;

    const order      = progressable[Math.floor(Math.random() * progressable.length)] as MockOrder;
    const nextStatus = NEXT_STATUS[order.status];
    if (!nextStatus) return;

    const previous = order.status;
    updateOrderStatus(order.id, nextStatus);

    this.subject.next({
      type:           'order.status_changed',
      orderId:        order.id,
      orderNumber:    order.orderNumber,
      previousStatus: previous,
      newStatus:      nextStatus,
      tableNumber:    order.tableNumber,
      updatedAt:      new Date().toISOString(),
    });
  }

  // ── New order (45–90 s) ──────────────────────────────────────────────────

  private scheduleNewOrder(): void {
    const delayMs = 45_000 + Math.random() * 45_000;
    this.newOrderTimerId = setTimeout(() => {
      this.emitNewOrder();
      this.scheduleNewOrder();
    }, delayMs);
  }

  private emitNewOrder(): void {
    const order = generateRandomOrder();
    this.subject.next({
      type:      'order.new',
      order,
      timestamp: new Date().toISOString(),
    });
  }

  // ── Kitchen delay (30–60 s) ──────────────────────────────────────────────

  private scheduleKitchenDelay(): void {
    const delayMs = 30_000 + Math.random() * 30_000;
    this.delayTimerId = setTimeout(() => {
      this.emitKitchenDelay();
      this.scheduleKitchenDelay();
    }, delayMs);
  }

  private emitKitchenDelay(): void {
    const inProgress = mockDb.orders.filter(o => o.status === 'in-progress');
    if (inProgress.length === 0) return;

    const order        = inProgress[Math.floor(Math.random() * inProgress.length)] as MockOrder;
    const delayMinutes = 5 + Math.floor(Math.random() * 15);
    updateOrderDelay(order.id, delayMinutes);

    this.subject.next({
      type:         'order.kitchen_delay',
      orderId:      order.id,
      orderNumber:  order.orderNumber,
      delayMinutes,
      timestamp:    new Date().toISOString(),
    });
  }

  // ── Priority change (60–120 s) ───────────────────────────────────────────

  private schedulePriorityChange(): void {
    const delayMs = 60_000 + Math.random() * 60_000;
    this.priorityTimerId = setTimeout(() => {
      this.emitPriorityChange();
      this.schedulePriorityChange();
    }, delayMs);
  }

  private emitPriorityChange(): void {
    const escalatable = mockDb.orders.filter(
      o => o.priority === 'normal' && o.status !== 'completed',
    );
    if (escalatable.length === 0) return;

    const order            = escalatable[Math.floor(Math.random() * escalatable.length)] as MockOrder;
    const previousPriority = order.priority;
    const newPriority: OrderPriority = 'priority';
    updateOrderPriority(order.id, newPriority);

    this.subject.next({
      type:             'order.priority_changed',
      orderId:          order.id,
      orderNumber:      order.orderNumber,
      previousPriority,
      newPriority,
      timestamp:        new Date().toISOString(),
    });
  }

  // ── Kitchen station update (8–15 s) ─────────────────────────────────────

  private scheduleKitchenStationUpdate(): void {
    const delayMs = 8_000 + Math.random() * 7_000;
    this.kitchenStationTimer = setTimeout(() => {
      this.emitKitchenStationUpdate();
      this.scheduleKitchenStationUpdate();
    }, delayMs);
  }

  private emitKitchenStationUpdate(): void {
    const station = WS_STATIONS[Math.floor(Math.random() * WS_STATIONS.length)]!;
    // Drift load by ±1
    station.load = Math.max(0, Math.min(station.capacity, station.load + (Math.random() > 0.5 ? 1 : -1)));
    const utilizationPercent = Math.round((station.load / station.capacity) * 100);

    this.subject.next({
      type:                'kitchen.station_update',
      stationId:           station.id,
      utilizationPercent,
      currentLoad:         station.load,
      capacity:            station.capacity,
      status:              wsStationStatus(station.load, station.capacity),
      timestamp:           new Date().toISOString(),
    });
  }

  // ── Notification (20–45 s) ──────────────────────────────────────────────

  private scheduleNotification(): void {
    const delayMs = 20_000 + Math.random() * 25_000;
    this.notificationTimer = setTimeout(() => {
      this.emitNotification();
      this.scheduleNotification();
    }, delayMs);
  }

  private emitNotification(): void {
    const templates: ReadonlyArray<{
      title: string;
      body: string;
      type: 'info' | 'warning' | 'error' | 'success';
    }> = [
      { title: 'Low Stock Alert',        body: 'Wagyu Ribeye stock is running low.',             type: 'warning' },
      { title: 'New VIP Reservation',    body: 'Table 12 booked for 8 guests at 20:00.',         type: 'info' },
      { title: 'Kitchen Overloaded',     body: 'Grill station at 95% capacity.',                 type: 'error' },
      { title: 'Order Delivered',        body: 'Order #204 has been delivered to table 5.',      type: 'success' },
      { title: 'Payment Received',       body: 'Table 9 settled their bill: $148.50.',           type: 'success' },
      { title: 'Staff Late Check-in',    body: 'Maria Garcia has not checked in yet.',           type: 'warning' },
      { title: 'Daily Goal Reached',     body: 'Revenue target of $10,000 hit at 21:15.',        type: 'success' },
      { title: 'System Maintenance',     body: 'Scheduled maintenance at 03:00 tonight.',        type: 'info' },
    ];

    const tpl = templates[Math.floor(Math.random() * templates.length)]!;
    this.notifCounter++;

    this.subject.next({
      type: 'notification.new',
      notification: {
        id:    `ws-notif-${this.notifCounter}`,
        title: tpl.title,
        body:  tpl.body,
        type:  tpl.type,
      },
      timestamp: new Date().toISOString(),
    });
  }

  // ── Kitchen capacity alert (45–90 s) ────────────────────────────────────

  private scheduleKitchenCapacityAlert(): void {
    const delayMs = 45_000 + Math.random() * 45_000;
    this.kitchenCapacityTimer = setTimeout(() => {
      this.emitKitchenCapacityAlert();
      this.scheduleKitchenCapacityAlert();
    }, delayMs);
  }

  private emitKitchenCapacityAlert(): void {
    const criticalStations = WS_STATIONS
      .filter(s => (s.load / s.capacity) >= 0.85)
      .map(s => s.id);

    const totalCap  = WS_STATIONS.reduce((acc, s) => acc + s.capacity, 0);
    const totalLoad = WS_STATIONS.reduce((acc, s) => acc + s.load, 0);
    const overallLoad = Math.round((totalLoad / totalCap) * 100);

    // Only emit when kitchen is under meaningful load
    if (overallLoad < 50 && criticalStations.length === 0) return;

    this.subject.next({
      type:             'kitchen.capacity_alert',
      overallLoad,
      criticalStations,
      timestamp:        new Date().toISOString(),
    });
  }
}
