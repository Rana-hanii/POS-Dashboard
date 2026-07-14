/** Raw shape returned by GET /api/reports/overview */
export interface OverviewMetricsDto {
  readonly totalRevenueCents: number;
  readonly totalCovers: number;
  readonly avgCheckCents: number;
  readonly activeOrders: number;
  readonly revenueGrowthPercent: number;
  readonly coverVsAvg: number;
  readonly avgCheckDeltaPercent: number;
}

/** Raw shape for a single hourly/daily data point */
export interface RevenuePointDto {
  readonly hour?: string;
  readonly label?: string;
  readonly revenueCents: number;
}

/** Raw shape returned by GET /api/reports/hourly and /api/reports/daily */
export interface RevenueDataDto {
  readonly data: RevenuePointDto[];
}

/** Raw staff member from GET /api/staff/top */
export interface StaffDto {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly revenueCents: number;
  readonly coverCount: number;
}

export interface TopStaffDto {
  readonly staff: StaffDto[];
}

/** Raw menu item from GET /api/inventory/popular */
export interface PopularItemDto {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly qtySold: number;
  readonly revenueCents: number;
  readonly trendPercent: number;
  readonly imageUrl?: string;
}

export interface PopularItemsDto {
  readonly items: PopularItemDto[];
}
