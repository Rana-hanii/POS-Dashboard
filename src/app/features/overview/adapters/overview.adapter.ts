import type {
  OverviewMetricsDto,
  RevenuePointDto,
  StaffDto,
  PopularItemDto,
} from '../dto/overview.dto';
import type {
  KpiMetric,
  RevenueDataPoint,
  StaffMember,
  PopularItem,
} from '../models/overview.model';
import { trendDirectionFromPercent } from '../models/overview.model';

/** Format cents → "$14,285.50" */
function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/** Format cents → "$66.75" */
function formatCurrencyShort(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/**
 * Maps raw overview metrics DTO into the four KPI metric cards
 * displayed on the Executive Dashboard.
 */
export function adaptMetrics(dto: OverviewMetricsDto): KpiMetric[] {
  return [
    {
      id: 'daily-revenue',
      label: 'Daily Revenue',
      value: formatCurrency(dto.totalRevenueCents),
      numericValue: dto.totalRevenueCents,
      iconName: 'circle-dollar-sign',
      trend: {
        percent: dto.revenueGrowthPercent,
        direction: trendDirectionFromPercent(dto.revenueGrowthPercent),
        label: `${dto.revenueGrowthPercent > 0 ? '+' : ''}${dto.revenueGrowthPercent}%`,
      },
    },
    {
      id: 'total-covers',
      label: 'Total Covers',
      value: dto.totalCovers.toString(),
      numericValue: dto.totalCovers,
      iconName: 'users',
      secondaryLabel: `vs avg ${dto.coverVsAvg}`,
    },
    {
      id: 'avg-check',
      label: 'Average Check',
      value: formatCurrencyShort(dto.avgCheckCents),
      numericValue: dto.avgCheckCents,
      iconName: 'receipt',
      trend: {
        percent: dto.avgCheckDeltaPercent,
        direction: trendDirectionFromPercent(dto.avgCheckDeltaPercent),
        label: `${dto.avgCheckDeltaPercent > 0 ? '+' : ''}${dto.avgCheckDeltaPercent}%`,
      },
    },
    {
      id: 'active-orders',
      label: 'Active Orders',
      value: dto.activeOrders.toString(),
      numericValue: dto.activeOrders,
      iconName: 'clipboard-list',
      liveIndicator: true,
    },
  ];
}

/** Maps a list of revenue data points (hourly or daily). */
export function adaptRevenuePoints(points: RevenuePointDto[]): RevenueDataPoint[] {
  return points.map(p => ({
    label: p.hour ?? p.label ?? '',
    revenueCents: p.revenueCents,
  }));
}

/** Maps staff DTOs and computes revenue percentage vs the top earner. */
export function adaptStaff(staff: StaffDto[]): StaffMember[] {
  const maxRevenue = Math.max(...staff.map(s => s.revenueCents), 1);
  return staff.map(s => ({
    id: s.id,
    name: s.name,
    role: s.role,
    revenueCents: s.revenueCents,
    coverCount: s.coverCount,
    revenuePercent: Math.round((s.revenueCents / maxRevenue) * 100),
  }));
}

/** Maps popular item DTOs to domain models. */
export function adaptPopularItems(items: PopularItemDto[]): PopularItem[] {
  return items.map(item => ({
    id: item.id,
    name: item.name,
    category: item.category,
    qtySold: item.qtySold,
    revenueCents: item.revenueCents,
    trendPercent: item.trendPercent,
    imageUrl: item.imageUrl,
  }));
}

/** Format cents → "$1,470.00" for display in table. */
export function formatRevenue(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
