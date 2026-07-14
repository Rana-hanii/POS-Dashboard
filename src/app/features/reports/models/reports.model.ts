// ── Period / view types ────────────────────────────────────────────────────────

export type ReportPeriod = 'today' | '7days' | '30days';
export type RevenueView  = 'hourly' | 'daily';
export type ReportsTab   = 'overview' | 'staff' | 'kitchen';

// ── KPI metrics ────────────────────────────────────────────────────────────────

export interface ReportMetrics {
  readonly totalRevenueCents: number;
  readonly totalCovers: number;
  readonly avgCheckCents: number;
  readonly activeOrders: number;
  readonly revenueGrowthPercent: number;
  readonly coverVsAvg: number;
  readonly avgCheckDeltaPercent: number;
}

// ── Revenue chart ──────────────────────────────────────────────────────────────

export interface RevenueDataPoint {
  readonly label: string;       // "19:00" for hourly, "Week 1" for daily
  readonly revenueCents: number;
}

// ── Staff ──────────────────────────────────────────────────────────────────────

export interface StaffPerformance {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly revenueCents: number;
  readonly ordersCount?: number;
  readonly avatarUrl?: string;
}

// ── Kitchen analytics ──────────────────────────────────────────────────────────

export interface BusyHour {
  readonly hour: string;
  readonly utilization: number;
}

export interface TopMarginItem {
  readonly name: string;
  readonly category: string;
  readonly marginPercent: number;
  readonly profitPerUnit: number;
}

export interface KitchenAnalytics {
  readonly busyHours: BusyHour[];
  readonly topMargins: TopMarginItem[];
  readonly laborCostPercent: number;
}

// ── Order breakdown (for donut chart) ─────────────────────────────────────────

export interface OrderTypeBreakdown {
  readonly dineIn: number;
  readonly takeaway: number;
  readonly delivery: number;
}
