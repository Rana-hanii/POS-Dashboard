// ── Enumerations ───────────────────────────────────────────────────────────────

export type OrderStatus   = 'new' | 'in-progress' | 'ready' | 'delivered' | 'completed';
export type OrderChannel  = 'dine-in' | 'takeaway' | 'delivery';
export type OrderPriority = 'normal' | 'priority' | 'vip';
export type SortOption    = 'newest' | 'oldest' | 'priority' | 'waiting-time';

// ── Sub-models ─────────────────────────────────────────────────────────────────

export interface OrderItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceCents: number;
  readonly notes?: string;
  readonly completed: boolean;
}

// ── Primary domain model ───────────────────────────────────────────────────────

export interface Order {
  readonly id: string;
  readonly orderNumber: number;
  readonly status: OrderStatus;
  readonly channel: OrderChannel;
  readonly priority: OrderPriority;
  readonly tableNumber: string;
  readonly customerName: string;
  readonly phoneNumber?: string;
  readonly serverName: string;
  readonly items: OrderItem[];
  readonly itemCount: number;             // computed by adapter
  readonly subtotalCents: number;
  readonly taxCents: number;
  readonly serviceChargeCents: number;
  readonly totalCents: number;            // computed by adapter
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly estimatedReadyAt?: string;
  readonly kitchenStartedAt?: string;
  readonly kitchenDelayMinutes?: number;
  readonly aiNote?: string;
  readonly isCancelled?: boolean;
}

// ── Create order payload ───────────────────────────────────────────────────────

export interface CreateOrderItemPayload {
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface CreateOrderPayload {
  customerName: string;
  phoneNumber?: string;
  channel: OrderChannel;
  priority: OrderPriority;
  tableNumber: string;
  items: CreateOrderItemPayload[];
}

// ── Filter & sort models ───────────────────────────────────────────────────────

export interface OrderFilters {
  readonly channel: OrderChannel | null;
  readonly priority: OrderPriority | null;
  readonly cashier: string | null;
}

// ── Kanban view model ──────────────────────────────────────────────────────────

export interface KanbanColumn {
  readonly status: OrderStatus;
  readonly label: string;
  readonly colorClass: string;
  readonly orders: Order[];
}

// ── Constants ─────────────────────────────────────────────────────────────────

export const KANBAN_COLUMNS: readonly Omit<KanbanColumn, 'orders'>[] = [
  { status: 'new',          label: 'Received',   colorClass: 'col--new'       },
  { status: 'in-progress',  label: 'Preparing',  colorClass: 'col--preparing' },
  { status: 'ready',        label: 'Ready',       colorClass: 'col--ready'     },
  { status: 'delivered',    label: 'Delivered',   colorClass: 'col--delivered' },
  { status: 'completed',    label: 'Completed',   colorClass: 'col--completed' },
];

/** Valid forward status transitions. */
export const NEXT_STATUS: Readonly<Record<OrderStatus, OrderStatus | null>> = {
  'new':         'in-progress',
  'in-progress': 'ready',
  'ready':       'delivered',
  'delivered':   'completed',
  'completed':   null,
};

export const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: 'newest',       label: 'Newest first'   },
  { value: 'oldest',       label: 'Oldest first'   },
  { value: 'priority',     label: 'Priority'       },
  { value: 'waiting-time', label: 'Waiting time'   },
];

export const DEFAULT_FILTERS: OrderFilters = {
  channel:  null,
  priority: null,
  cashier:  null,
};

/** Badge display config for order channel labels. */
export const ORDER_CHANNEL_DISPLAY: Readonly<
  Record<OrderChannel, { label: string; variant: 'info' | 'secondary' | 'warning' }>
> = {
  'dine-in':  { label: 'Dine-in',  variant: 'info'      },
  'takeaway': { label: 'Takeaway', variant: 'secondary'  },
  'delivery': { label: 'Delivery', variant: 'warning'    },
};

/** Badge display config for order priority labels. */
export const ORDER_PRIORITY_DISPLAY: Readonly<
  Record<OrderPriority, { label: string; variant: 'neutral' | 'warning' | 'primary' }>
> = {
  normal:   { label: 'Normal',   variant: 'neutral'   },
  priority: { label: 'Priority', variant: 'warning'   },
  vip:      { label: 'VIP',      variant: 'primary'   },
};

/** Human-readable label for the next status action button. */
export const ORDER_STATUS_NEXT_LABEL: Readonly<Record<OrderStatus, string>> = {
  'new':         'Start Prep',
  'in-progress': 'Mark Ready',
  'ready':       'Delivered',
  'delivered':   'Complete',
  'completed':   '',
};
