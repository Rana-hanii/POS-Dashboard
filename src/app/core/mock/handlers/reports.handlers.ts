import { http, HttpResponse, delay } from 'msw';
import { mockDb } from '../mock-db';

const LATENCY = () => delay(150 + Math.random() * 200);

function generateDailyBreakdown(days: number) {
  const result = [];
  for (let i = days; i >= 1; i--) {
    const date = new Date(Date.now() - i * 86_400_000);
    const covers = 80 + Math.floor(Math.random() * 100);
    const avgCheck = 65 + Math.floor(Math.random() * 40);
    const totalNet = covers * avgCheck;
    result.push({
      date: date.toISOString().slice(0, 10),
      covers,
      avgCheckCents: avgCheck * 100,
      totalNetCents: totalNet * 100,
      tipsCents: Math.round(totalNet * 0.2) * 100,
      status: 'closed',
    });
  }
  return result;
}

/** Hourly revenue seed — matches the rising-evening curve in the screenshot. */
const HOURLY_REVENUE: ReadonlyArray<{ hour: string; revenueCents: number }> = [
  { hour: '11:00', revenueCents: 112_000 },
  { hour: '12:00', revenueCents: 245_000 },
  { hour: '13:00', revenueCents: 380_000 },
  { hour: '14:00', revenueCents: 210_000 },
  { hour: '15:00', revenueCents: 160_000 },
  { hour: '16:00', revenueCents: 220_000 },
  { hour: '17:00', revenueCents: 310_000 },
  { hour: '18:00', revenueCents: 480_000 },
  { hour: '19:00', revenueCents: 720_000 },
  { hour: '20:00', revenueCents: 610_000 },
  { hour: '21:00', revenueCents: 580_000 },
  { hour: '22:00', revenueCents: 840_000 },
  { hour: '23:00', revenueCents: 960_000 },
];

/** Daily revenue — 4 weeks of data for the "Daily" chart toggle. */
const DAILY_REVENUE: ReadonlyArray<{ label: string; revenueCents: number }> = [
  { label: 'Week 1', revenueCents: 2_800_000 },
  { label: 'Week 2', revenueCents: 4_200_000 },
  { label: 'Week 3', revenueCents: 6_500_000 },
  { label: 'Week 4', revenueCents: 8_100_000 },
];

export const reportsHandlers = [
  /** KPI summary card data */
  http.get('/api/reports/overview', async () => {
    await LATENCY();
    return HttpResponse.json({
      totalRevenueCents: 14_285_050,
      totalCovers: 214,
      avgCheckCents: 6675,
      activeOrders: mockDb.orders.filter(
        o => o.status === 'new' || o.status === 'in-progress' || o.status === 'ready',
      ).length,
      revenueGrowthPercent: 12,
      coverVsAvg: 182,
      avgCheckDeltaPercent: -2,
    });
  }),

  /** Hourly revenue data — Revenue Trends chart (Hourly view) */
  http.get('/api/reports/hourly', async () => {
    await LATENCY();
    return HttpResponse.json({ data: HOURLY_REVENUE });
  }),

  /** Daily revenue data — Revenue Trends chart (Daily view) */
  http.get('/api/reports/daily', async () => {
    await LATENCY();
    return HttpResponse.json({
      breakdown: generateDailyBreakdown(30),
      data: DAILY_REVENUE,
      totalRevenueCents: 142_850_00,
      growthPercent: 12.5,
    });
  }),

  /** Top staff by revenue — Staff Performance panel */
  http.get('/api/staff/top', async () => {
    await LATENCY();
    const sorted = [...mockDb.staff]
      .filter(s => s.revenueCents > 0)
      .sort((a, b) => b.revenueCents - a.revenueCents)
      .slice(0, 5);
    return HttpResponse.json({ staff: sorted });
  }),

  /** All staff */
  http.get('/api/staff', async () => {
    await LATENCY();
    return HttpResponse.json(mockDb.staff);
  }),

  /** Reports analytics (existing) */
  http.get('/api/reports/staff', async () => {
    await LATENCY();
    return HttpResponse.json({
      busyHours: [
        { hour: '19:00', utilization: 95 },
        { hour: '20:00', utilization: 82 },
        { hour: '13:00', utilization: 65 },
        { hour: '18:00', utilization: 58 },
      ],
      topMargins: [
        { name: 'Reserve Wagyu Ribeye', category: 'Main Course', marginPercent: 78, profitPerUnit: 6200 },
        { name: 'Vintage Burgundy 2012', category: 'Wine Cellar', marginPercent: 84, profitPerUnit: 14500 },
        { name: 'Truffle Infused Risotto', category: 'Appetizer', marginPercent: 72, profitPerUnit: 1850 },
      ],
      laborCostPercent: 28,
    });
  }),
];
