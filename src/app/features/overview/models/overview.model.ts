export type TrendDirection      = 'up' | 'down' | 'neutral';
export type ChartPeriod         = 'hourly' | 'daily';
export type PopularItemsPeriod  = 'today' | 'week' | 'month';

export interface TrendIndicator {
  readonly percent: number;
  readonly direction: TrendDirection;
  readonly label: string;
}

export interface KpiMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly numericValue: number;
  readonly iconName: string;
  readonly trend?: TrendIndicator;
  readonly liveIndicator?: boolean;
  readonly secondaryLabel?: string;
}

export interface RevenueDataPoint {
  readonly label: string;
  readonly revenueCents: number;
}

export interface StaffMember {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly revenueCents: number;
  readonly coverCount: number;
  readonly revenuePercent: number;
}

export interface PopularItem {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly qtySold: number;
  readonly revenueCents: number;
  readonly trendPercent: number;
  readonly imageUrl?: string;
}

export interface OverviewData {
  readonly metrics: KpiMetric[];
  readonly hourlyRevenue: RevenueDataPoint[];
  readonly dailyRevenue: RevenueDataPoint[];
  readonly staff: StaffMember[];
  readonly popularItems: PopularItem[];
}

// ── Trend derivation (shared business rule) ───────────────────────────────────
// A single "sign of the percent" rule backs both the KPI trend arrows (adapter)
// and the popular-items trend badges — centralized so both agree on what
// counts as "up"/"down"/"neutral".

/** Derives the semantic trend direction from a signed percent value. */
export function trendDirectionFromPercent(percent: number): TrendDirection {
  if (percent > 0) return 'up';
  if (percent < 0) return 'down';
  return 'neutral';
}

/** Maps a trend direction to its display badge/semantic variant. */
export const TREND_DIRECTION_VARIANT: Record<TrendDirection, 'success' | 'error' | 'neutral'> = {
  up:      'success',
  down:    'error',
  neutral: 'neutral',
};
