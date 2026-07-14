import {
  KitchenAnalytics,
  ReportMetrics,
  RevenueDataPoint,
  StaffPerformance,
} from '../models/reports.model';
import {
  DailyRevenueResponseDto,
  HourlyRevenueResponseDto,
  KitchenAnalyticsDto,
  ReportMetricsDto,
  TopStaffResponseDto,
} from '../dto/reports.dto';

export function adaptMetrics(dto: ReportMetricsDto): ReportMetrics {
  return {
    totalRevenueCents:    dto.totalRevenueCents,
    totalCovers:          dto.totalCovers,
    avgCheckCents:        dto.avgCheckCents,
    activeOrders:         dto.activeOrders,
    revenueGrowthPercent: dto.revenueGrowthPercent,
    coverVsAvg:           dto.coverVsAvg,
    avgCheckDeltaPercent: dto.avgCheckDeltaPercent,
  };
}

export function adaptHourlyRevenue(dto: HourlyRevenueResponseDto): RevenueDataPoint[] {
  return dto.data.map(p => ({ label: p.hour, revenueCents: p.revenueCents }));
}

export function adaptDailyRevenue(dto: DailyRevenueResponseDto): RevenueDataPoint[] {
  return dto.data.map(p => ({ label: p.label, revenueCents: p.revenueCents }));
}

export function adaptTopStaff(dto: TopStaffResponseDto): StaffPerformance[] {
  return dto.staff.map(s => ({
    id:           s.id,
    name:         s.name,
    role:         s.role,
    revenueCents: s.revenueCents,
    ordersCount:  s.ordersCount ?? s.coverCount,
    avatarUrl:    s.avatarUrl,
  }));
}

export function adaptKitchenAnalytics(dto: KitchenAnalyticsDto): KitchenAnalytics {
  return {
    busyHours:        dto.busyHours,
    topMargins:       dto.topMargins,
    laborCostPercent: dto.laborCostPercent,
  };
}
