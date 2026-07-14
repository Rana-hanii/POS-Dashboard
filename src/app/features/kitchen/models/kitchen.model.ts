// ── Value types ────────────────────────────────────────────────────────────────

export type KitchenStationId =
  | 'grill' | 'fryer' | 'pizza' | 'salad' | 'drinks' | 'desserts';

export type KitchenStationStatus =
  | 'idle' | 'busy' | 'overloaded' | 'offline' | 'maintenance';

export type KitchenOverallStatus = 'normal' | 'busy' | 'critical' | 'offline';

export type KitchenEventType =
  | 'order.assigned'
  | 'order.completed'
  | 'station.overloaded'
  | 'station.recovered'
  | 'station.offline'
  | 'station.maintenance'
  | 'chef.unavailable'
  | 'kitchen.delay'
  | 'kitchen.capacity_alert'
  | 'kitchen.station_update';

export type KitchenEventSeverity = 'info' | 'warning' | 'critical' | 'success';

// ── Station ────────────────────────────────────────────────────────────────────

export interface KitchenStation {
  readonly id: KitchenStationId;
  readonly name: string;
  readonly capacity: number;
  readonly currentLoad: number;
  readonly utilizationPercent: number; // 0–100
  readonly status: KitchenStationStatus;
  readonly avgPrepTimeMinutes: number;
  readonly completedToday: number;
  readonly activeOrderIds: readonly string[];
}

// ── Overview ───────────────────────────────────────────────────────────────────

export interface KitchenOverview {
  readonly status: KitchenOverallStatus;
  readonly loadPercent: number;       // 0–100 across all stations
  readonly activeChefs: number;
  readonly activeOrders: number;
  readonly delayedOrders: number;
  readonly avgPrepTimeMinutes: number;
  readonly efficiency: number;        // 0–100
  readonly throughputPerHour: number;
  readonly stations: KitchenStation[];
  readonly updatedAt: string;
}

// ── Ticket item (single line on a KDS card) ────────────────────────────────────

export interface KitchenTicketItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly notes?: string;
  readonly completed: boolean;
}

// ── Queue ──────────────────────────────────────────────────────────────────────

export type KitchenOrderType = 'dine-in' | 'takeaway' | 'delivery';

export interface KitchenQueueItem {
  readonly orderId: string;
  readonly orderNumber: number;
  readonly priority: 'normal' | 'priority' | 'vip';
  readonly stationId: KitchenStationId;
  readonly estimatedCompletionAt: string;
  readonly waitingMinutes: number;
  readonly hasDelay: boolean;
  readonly delayMinutes: number;
  // KDS fields
  readonly tableNumber: string;
  readonly customerName: string;
  readonly orderType: KitchenOrderType;
  readonly items: KitchenTicketItem[];
  readonly createdAt: string;
}

// ── Activity event ─────────────────────────────────────────────────────────────

export interface KitchenActivityEvent {
  readonly id: string;
  readonly type: KitchenEventType;
  readonly message: string;
  readonly severity: KitchenEventSeverity;
  readonly stationId?: KitchenStationId;
  readonly timestamp: string;
}

// ── Load timeline ──────────────────────────────────────────────────────────────

export interface KitchenLoadDataPoint {
  readonly timestamp: string;
  readonly loadPercent: number;
}

// ── Constants ──────────────────────────────────────────────────────────────────

export const KITCHEN_STATION_NAMES: Record<KitchenStationId, string> = {
  grill:    'Grill',
  fryer:    'Fryer',
  pizza:    'Pizza',
  salad:    'Salad',
  drinks:   'Drinks',
  desserts: 'Desserts',
};

export const OVERLOAD_THRESHOLD = 90;  // loadPercent ≥ this → critical
export const BUSY_THRESHOLD     = 70;  // loadPercent ≥ this → busy
export const MAX_ACTIVITY_EVENTS = 30; // keep last N events in store

// KPI severity thresholds — shared by KitchenStore.kpiStatus and any
// component surfacing the same metrics, so the business rule lives in one
// place instead of being re-declared as magic numbers per component.
export const ACTIVE_ORDERS_WARNING_THRESHOLD = 20;   // activeOrders > this → warning
export const DELAYED_ORDERS_WARNING_THRESHOLD  = 2;  // delayedOrders ≥ this → warning
export const DELAYED_ORDERS_CRITICAL_THRESHOLD = 5;  // delayedOrders ≥ this → critical
export const AVG_PREP_TIME_WARNING_THRESHOLD = 25;   // avgPrepTimeMinutes > this → warning
export const EFFICIENCY_WARNING_THRESHOLD  = 75;     // efficiency < this → warning
export const EFFICIENCY_CRITICAL_THRESHOLD = 60;     // efficiency < this → critical

export type KpiStatus = 'normal' | 'warning' | 'critical';

export interface KitchenKpiStatuses {
  readonly load: KpiStatus;
  readonly activeOrders: KpiStatus;
  readonly delayedOrders: KpiStatus;
  readonly avgPrepTime: KpiStatus;
  readonly efficiency: KpiStatus;
}

/** Pure derivation of per-metric severity from a kitchen overview snapshot. */
export function deriveKitchenKpiStatuses(overview: KitchenOverview | null): KitchenKpiStatuses {
  if (!overview) {
    return { load: 'normal', activeOrders: 'normal', delayedOrders: 'normal', avgPrepTime: 'normal', efficiency: 'normal' };
  }
  return {
    load: overview.loadPercent >= OVERLOAD_THRESHOLD
      ? 'critical'
      : overview.loadPercent >= BUSY_THRESHOLD ? 'warning' : 'normal',
    activeOrders: overview.activeOrders > ACTIVE_ORDERS_WARNING_THRESHOLD ? 'warning' : 'normal',
    delayedOrders: overview.delayedOrders >= DELAYED_ORDERS_CRITICAL_THRESHOLD
      ? 'critical'
      : overview.delayedOrders >= DELAYED_ORDERS_WARNING_THRESHOLD ? 'warning' : 'normal',
    avgPrepTime: overview.avgPrepTimeMinutes > AVG_PREP_TIME_WARNING_THRESHOLD ? 'warning' : 'normal',
    efficiency: overview.efficiency < EFFICIENCY_CRITICAL_THRESHOLD
      ? 'critical'
      : overview.efficiency < EFFICIENCY_WARNING_THRESHOLD ? 'warning' : 'normal',
  };
}

export const ALL_STATION_IDS: readonly KitchenStationId[] = [
  'grill', 'fryer', 'pizza', 'salad', 'drinks', 'desserts',
];
