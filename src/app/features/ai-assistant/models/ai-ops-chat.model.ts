// ── Chat status / roles ──────────────────────────────────────────────────────

export type OpsChatStatus =
  | 'idle'
  | 'thinking'
  | 'streaming'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type OpsMessageRole = 'user' | 'assistant' | 'system';

export type OpsIntent =
  | 'delayed_orders'
  | 'high_priority'
  | 'kitchen_load'
  | 'station_overload'
  | 'delivery_count'
  | 'cashier_leader'
  | 'revenue_today'
  | 'top_products'
  | 'allergy_warnings'
  | 'attention_needed'
  | 'ops_summary'
  | 'inventory_alerts'
  | 'employee_performance'
  | 'system_health'
  | 'notifications'
  | 'general';

export type OpsBlockType = 'table' | 'kpi' | 'station' | 'link' | 'badge';

// ── Rich response blocks ─────────────────────────────────────────────────────

export interface OpsTableColumn {
  readonly key: string;
  readonly label: string;
}

export interface OpsTableBlock {
  readonly type: 'table';
  readonly title: string;
  readonly columns: readonly OpsTableColumn[];
  readonly rows: readonly Record<string, string | number>[];
}

export interface OpsKpiBlock {
  readonly type: 'kpi';
  readonly title: string;
  readonly items: readonly {
    readonly label: string;
    readonly value: string;
    readonly tone?: 'default' | 'success' | 'warning' | 'error';
  }[];
}

export interface OpsStationBlock {
  readonly type: 'station';
  readonly name: string;
  readonly utilizationPercent: number;
  readonly activeOrders: number;
  readonly estimatedDelayMinutes: number;
  readonly status: string;
}

export interface OpsLinkBlock {
  readonly type: 'link';
  readonly label: string;
  readonly route: string;
}

export interface OpsBadgeBlock {
  readonly type: 'badge';
  readonly label: string;
  readonly tone: 'default' | 'success' | 'warning' | 'error';
}

export type OpsResponseBlock =
  | OpsTableBlock
  | OpsKpiBlock
  | OpsStationBlock
  | OpsLinkBlock
  | OpsBadgeBlock;

// ── Messages & conversations ─────────────────────────────────────────────────

export interface OpsChatMessage {
  readonly id: string;
  readonly role: OpsMessageRole;
  readonly content: string;
  readonly createdAt: string;
  readonly isPartial?: boolean;
  readonly blocks?: readonly OpsResponseBlock[];
  readonly followUps?: readonly string[];
  readonly thinkingSteps?: readonly string[];
  readonly intent?: OpsIntent;
  readonly error?: string | null;
}

export interface OpsConversation {
  readonly id: string;
  readonly title: string;
  readonly messages: readonly OpsChatMessage[];
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly pinned: boolean;
  readonly favorite?: boolean;
}

export interface OpsSuggestedPrompt {
  readonly id: string;
  readonly label: string;
  readonly prompt: string;
  readonly intent: OpsIntent;
  readonly category: string;
}

// ── Context snapshot (sent to MSW) ───────────────────────────────────────────

export interface AiOpsContextSnapshot {
  readonly generatedAt: string;
  readonly orders: {
    readonly total: number;
    readonly active: number;
    readonly delayed: readonly {
      readonly id: string;
      readonly channel: string;
      readonly cashier: string;
      readonly priority: string;
      readonly status: string;
      readonly ageMinutes: number;
    }[];
    readonly highPriority: readonly {
      readonly id: string;
      readonly channel: string;
      readonly status: string;
    }[];
    readonly byChannel: Record<string, number>;
    readonly byCashier: readonly { readonly name: string; readonly count: number }[];
  };
  readonly kitchen: {
    readonly loadPercent: number;
    readonly status: string;
    readonly isOverloaded: boolean;
    readonly avgPrepMinutes: number;
    readonly queueLength: number;
    readonly stations: readonly {
      readonly id: string;
      readonly name: string;
      readonly utilizationPercent: number;
      readonly currentLoad: number;
      readonly capacity: number;
      readonly status: string;
    }[];
  };
  readonly overview: {
    readonly revenueCents: number;
    readonly orderCount: number;
    readonly avgTicketCents: number;
    readonly popularItems: readonly {
      readonly name: string;
      readonly qtySold: number;
    }[];
  };
  readonly reports: {
    readonly revenueCents: number;
    readonly completedOrders: number;
    readonly topStaff: readonly {
      readonly name: string;
      readonly ordersHandled: number;
    }[];
  };
  readonly inventory: {
    readonly outOfStock: readonly {
      readonly name: string;
      readonly sku: string;
      readonly category: string;
    }[];
    readonly lowStockCount: number;
  };
  readonly notifications: {
    readonly unreadCount: number;
    readonly allergies: readonly {
      readonly title: string;
      readonly body: string;
    }[];
    readonly critical: readonly {
      readonly title: string;
      readonly body: string;
    }[];
  };
}

// ── Chat request / response domain ───────────────────────────────────────────

export interface OpsChatRequest {
  readonly conversationId: string | null;
  readonly message: string;
  readonly intentHint?: OpsIntent;
  readonly memory: readonly { readonly role: OpsMessageRole; readonly content: string }[];
  readonly context: AiOpsContextSnapshot;
}

export interface OpsChatResponse {
  readonly conversationId: string;
  readonly messageId: string;
  readonly intent: OpsIntent;
  readonly thinkingSteps: readonly string[];
  readonly markdown: string;
  readonly blocks: readonly OpsResponseBlock[];
  readonly followUps: readonly string[];
  readonly titleSuggestion?: string;
}

export interface OpsChatSendPayload {
  readonly message: string;
  readonly intentHint?: OpsIntent;
}

// ── Defaults ─────────────────────────────────────────────────────────────────

export const DEFAULT_THINKING_STEPS: readonly string[] = [
  'Analyzing Orders…',
  'Checking Kitchen…',
  'Reviewing Inventory…',
  'Generating Summary…',
];

export const MEMORY_WINDOW = 12;

export const DEFAULT_SUGGESTED_PROMPTS: readonly OpsSuggestedPrompt[] = [
  { id: 'p-rev', label: "Today's Revenue", prompt: "Show today's revenue.", intent: 'revenue_today', category: 'Reports' },
  { id: 'p-del', label: 'Delayed Orders', prompt: 'Which orders are delayed?', intent: 'delayed_orders', category: 'Orders' },
  { id: 'p-kit', label: 'Kitchen Status', prompt: 'What is the current kitchen load?', intent: 'kitchen_load', category: 'Kitchen' },
  { id: 'p-top', label: 'Top Selling Products', prompt: 'What products are selling the most?', intent: 'top_products', category: 'Inventory' },
  { id: 'p-cap', label: 'Current Capacity', prompt: 'Which station is overloaded?', intent: 'station_overload', category: 'Kitchen' },
  { id: 'p-inv', label: 'Inventory Alerts', prompt: 'Are there any inventory alerts?', intent: 'inventory_alerts', category: 'Inventory' },
  { id: 'p-emp', label: 'Employee Performance', prompt: 'Which cashier has the most orders?', intent: 'cashier_leader', category: 'Staff' },
  { id: 'p-sys', label: 'System Health', prompt: 'Summarize system health and open alerts.', intent: 'system_health', category: 'System' },
];
