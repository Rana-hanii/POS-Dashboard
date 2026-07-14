// ── Raw API shapes ─────────────────────────────────────────────────────────────

export interface ReportMetricsDto {
  readonly totalRevenueCents: number;
  readonly totalCovers: number;
  readonly avgCheckCents: number;
  readonly activeOrders: number;
  readonly revenueGrowthPercent: number;
  readonly coverVsAvg: number;
  readonly avgCheckDeltaPercent: number;
}

export interface HourlyRevenuePointDto {
  readonly hour: string;
  readonly revenueCents: number;
}

export interface DailyRevenuePointDto {
  readonly label: string;
  readonly revenueCents: number;
}

export interface HourlyRevenueResponseDto {
  readonly data: HourlyRevenuePointDto[];
}

export interface DailyRevenueResponseDto {
  readonly data: DailyRevenuePointDto[];
  readonly totalRevenueCents?: number;
  readonly growthPercent?: number;
}

export interface StaffDto {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly revenueCents: number;
  readonly ordersCount?: number;
  readonly coverCount?: number;
  readonly avatarUrl?: string;
}

export interface TopStaffResponseDto {
  readonly staff: StaffDto[];
}

export interface KitchenAnalyticsDto {
  readonly busyHours: Array<{ hour: string; utilization: number }>;
  readonly topMargins: Array<{
    name: string;
    category: string;
    marginPercent: number;
    profitPerUnit: number;
  }>;
  readonly laborCostPercent: number;
}
