/**
 * kitchen.handlers.ts — MSW handlers for the Kitchen Load Monitor API.
 *
 * The handler maintains its own in-memory `kitchenState` (not in mock-db.ts)
 * so kitchen data stays isolated from the orders domain.
 *
 * Endpoints:
 *   GET  /api/kitchen/overview               — full overview + all stations
 *   GET  /api/kitchen/stations               — station array only
 *   GET  /api/kitchen/queue                  — active orders derived from mockDb
 *   GET  /api/kitchen/events/history         — last 20 activity events
 *   POST /api/kitchen/stations/:id/simulate  — inject a capacity event
 */

import { delay, http, HttpResponse } from 'msw';
import { mockDb } from '../mock-db';

// ── Types (matches KitchenDto shapes) ─────────────────────────────────────────

type StationId = 'grill' | 'fryer' | 'pizza' | 'salad' | 'drinks' | 'desserts';
type StationStatus = 'idle' | 'busy' | 'overloaded' | 'offline' | 'maintenance';
type OverallStatus = 'normal' | 'busy' | 'critical' | 'offline';

interface StationState {
  id: StationId;
  name: string;
  capacity: number;
  currentLoad: number;
  avgPrepTimeMinutes: number;
  completedToday: number;
  status: StationStatus;
}

interface ActivityEventRecord {
  id: string;
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  stationId?: StationId;
  timestamp: string;
}

// ── In-memory station state ───────────────────────────────────────────────────

const INITIAL_STATIONS: StationState[] = [
  { id: 'grill',    name: 'Grill',    capacity: 6, currentLoad: 5, avgPrepTimeMinutes: 18, completedToday: 42, status: 'busy'       },
  { id: 'fryer',    name: 'Fryer',    capacity: 4, currentLoad: 2, avgPrepTimeMinutes: 10, completedToday: 31, status: 'busy'       },
  { id: 'pizza',    name: 'Pizza',    capacity: 4, currentLoad: 1, avgPrepTimeMinutes: 22, completedToday: 18, status: 'idle'       },
  { id: 'salad',    name: 'Salad',    capacity: 5, currentLoad: 3, avgPrepTimeMinutes:  8, completedToday: 55, status: 'busy'       },
  { id: 'drinks',   name: 'Drinks',   capacity: 8, currentLoad: 4, avgPrepTimeMinutes:  4, completedToday: 78, status: 'busy'       },
  { id: 'desserts', name: 'Desserts', capacity: 3, currentLoad: 1, avgPrepTimeMinutes: 12, completedToday: 22, status: 'idle'       },
];

let stations: StationState[] = INITIAL_STATIONS.map(s => ({ ...s }));
let activeChefs = 8;

const activityLog: ActivityEventRecord[] = [
  { id: 'evt-001', type: 'order.assigned',    message: 'Order #4885 assigned to Grill station',       severity: 'info',     stationId: 'grill',    timestamp: new Date(Date.now() - 2 * 60_000).toISOString() },
  { id: 'evt-002', type: 'station.overloaded', message: 'Grill station approaching capacity (83%)',    severity: 'warning',  stationId: 'grill',    timestamp: new Date(Date.now() - 4 * 60_000).toISOString() },
  { id: 'evt-003', type: 'order.completed',   message: 'Order #4875 completed at Salad station',      severity: 'success',  stationId: 'salad',    timestamp: new Date(Date.now() - 6 * 60_000).toISOString() },
  { id: 'evt-004', type: 'chef.unavailable',  message: 'Chef unavailable — grill coverage adjusted',  severity: 'warning',  stationId: 'grill',    timestamp: new Date(Date.now() - 9 * 60_000).toISOString() },
  { id: 'evt-005', type: 'order.assigned',    message: 'Order #4891 assigned to Drinks station',      severity: 'info',     stationId: 'drinks',   timestamp: new Date(Date.now() - 11 * 60_000).toISOString() },
  { id: 'evt-006', type: 'station.recovered', message: 'Pizza station load normalised (25%)',          severity: 'success',  stationId: 'pizza',    timestamp: new Date(Date.now() - 14 * 60_000).toISOString() },
  { id: 'evt-007', type: 'order.completed',   message: 'Order #4395 completed at Grill station',      severity: 'success',  stationId: 'grill',    timestamp: new Date(Date.now() - 18 * 60_000).toISOString() },
  { id: 'evt-008', type: 'kitchen.delay',     message: 'Kitchen delay: Grill backlog +8 min',         severity: 'warning',  stationId: 'grill',    timestamp: new Date(Date.now() - 22 * 60_000).toISOString() },
  { id: 'evt-009', type: 'order.assigned',    message: 'Order #4402 assigned to Grill station',       severity: 'info',     stationId: 'grill',    timestamp: new Date(Date.now() - 25 * 60_000).toISOString() },
  { id: 'evt-010', type: 'station.recovered', message: 'Fryer station fully operational',             severity: 'success',  stationId: 'fryer',    timestamp: new Date(Date.now() - 30 * 60_000).toISOString() },
];

let eventSeq = 11;

// ── Helpers ───────────────────────────────────────────────────────────────────

const LATENCY = () => delay(200 + Math.random() * 200);
const now = () => new Date().toISOString();

function jitter(base: number, range: number): number {
  return Math.max(0, Math.min(base + Math.round((Math.random() - 0.5) * 2 * range), 100));
}

function deriveStatus(load: number, capacity: number): StationStatus {
  const pct = load / capacity;
  if (pct === 0)   return 'idle';
  if (pct >= 0.9)  return 'overloaded';
  return 'busy';
}

function computeOverview(): object {
  const liveStations = stations.map(s => {
    const load     = Math.min(s.capacity, Math.max(0, s.currentLoad + Math.round((Math.random() - 0.5) * 1)));
    const util     = Math.round((load / s.capacity) * 100);
    return {
      id:                  s.id,
      name:                s.name,
      capacity:            s.capacity,
      currentLoad:         load,
      utilizationPercent:  util,
      status:              deriveStatus(load, s.capacity),
      avgPrepTimeMinutes:  s.avgPrepTimeMinutes,
      completedToday:      s.completedToday,
      activeOrderIds:      [] as string[],
    };
  });

  const totalCap   = stations.reduce((acc, s) => acc + s.capacity, 0);
  const totalLoad  = liveStations.reduce((acc, s) => acc + s.currentLoad, 0);
  const loadPct    = Math.round((totalLoad / totalCap) * 100);
  const delayed    = mockDb.orders.filter(o => (o.kitchenDelayMinutes ?? 0) > 0 && o.status === 'in-progress').length;
  const active     = mockDb.orders.filter(o => o.status === 'in-progress').length;
  const avgPrep    = Math.round(liveStations.reduce((acc, s) => acc + s.avgPrepTimeMinutes, 0) / liveStations.length);
  const efficiency = Math.max(50, 100 - (delayed * 8) - Math.max(0, loadPct - 70));

  let overallStatus: OverallStatus = 'normal';
  if (loadPct >= 90) overallStatus = 'critical';
  else if (loadPct >= 70) overallStatus = 'busy';

  return {
    status:               overallStatus,
    loadPercent:          loadPct,
    activeChefs,
    activeOrders:         active,
    delayedOrders:        delayed,
    avgPrepTimeMinutes:   avgPrep,
    efficiency:           Math.min(100, Math.round(efficiency)),
    throughputPerHour:    Math.round(liveStations.reduce((acc, s) => acc + s.completedToday, 0) / 8),
    stations:             liveStations,
    updatedAt:            now(),
  };
}

function buildQueue(): object[] {
  const STATION_MAP: Record<string, StationId> = {
    'dine-in':  'grill',
    'delivery': 'fryer',
    'takeaway': 'salad',
  };

  return mockDb.orders
    .filter(o => (o.status === 'new' || o.status === 'in-progress') && !o.isCancelled)
    .sort((a, b) => {
      const pri: Record<string, number> = { vip: 0, priority: 1, normal: 2 };
      return (pri[a.priority] ?? 2) - (pri[b.priority] ?? 2);
    })
    .map(o => {
      const stationId   = STATION_MAP[o.type] ?? 'grill';
      const waiting     = Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 60_000);
      const basePrep    = 20; // minutes
      const eta         = new Date(Date.now() + (o.kitchenDelayMinutes ?? 0) * 60_000 + basePrep * 60_000).toISOString();
      return {
        orderId:               o.id,
        orderNumber:           o.orderNumber,
        priority:              o.priority,
        stationId,
        estimatedCompletionAt: eta,
        waitingMinutes:        waiting,
        hasDelay:              (o.kitchenDelayMinutes ?? 0) > 0,
        delayMinutes:          o.kitchenDelayMinutes ?? 0,
        // KDS fields
        tableNumber:           o.tableNumber,
        customerName:          o.customerName,
        orderType:             o.type,
        createdAt:             o.createdAt,
        items:                 o.items.map(item => ({
          id:        item.id,
          name:      item.name,
          quantity:  item.quantity,
          notes:     item.notes,
          completed: item.completed,
        })),
      };
    });
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export const kitchenHandlers = [

  /** GET /api/kitchen/overview — full kitchen overview with all stations. */
  http.get('/api/kitchen/overview', async () => {
    await LATENCY();
    return HttpResponse.json(computeOverview());
  }),

  /** GET /api/kitchen/stations — station array. */
  http.get('/api/kitchen/stations', async () => {
    await LATENCY();
    const overview = computeOverview() as { stations: object[] };
    return HttpResponse.json({ stations: overview.stations });
  }),

  /** GET /api/kitchen/queue — active order queue derived from mockDb. */
  http.get('/api/kitchen/queue', async () => {
    await LATENCY();
    return HttpResponse.json({ queue: buildQueue() });
  }),

  /** GET /api/kitchen/events/history — last 20 activity events. */
  http.get('/api/kitchen/events/history', async () => {
    await LATENCY();
    return HttpResponse.json({ events: [...activityLog].slice(-20).reverse() });
  }),

  /** POST /api/kitchen/orders/:id/complete — mark an order as ready. */
  http.post('/api/kitchen/orders/:id/complete', async ({ params }) => {
    await LATENCY();
    const orderId = params['id'] as string;
    const order   = mockDb.orders.find(o => o.id === orderId);
    if (!order) return new HttpResponse(null, { status: 404 });

    (order as { status: string }).status = 'ready';
    (order as { updatedAt: string }).updatedAt = now();
    order.items.forEach(item => ((item as { completed: boolean }).completed = true));

    activityLog.push({
      id:        `evt-${String(eventSeq++).padStart(3, '0')}`,
      type:      'order.completed',
      message:   `Order #${order.orderNumber} completed at kitchen`,
      severity:  'success',
      timestamp: now(),
    });
    if (activityLog.length > 50) activityLog.splice(0, activityLog.length - 50);

    return HttpResponse.json({ orderId, status: 'ready' });
  }),

  /** POST /api/kitchen/stations/:id/simulate — inject capacity event for a station. */
  http.post('/api/kitchen/stations/:id/simulate', async ({ params, request }) => {
    await LATENCY();
    const stationId = params['id'] as StationId;
    const body      = await request.json() as { action: 'overload' | 'recover' | 'offline' | 'maintenance' };
    const station   = stations.find(s => s.id === stationId);
    if (!station) return new HttpResponse(null, { status: 404 });

    switch (body.action) {
      case 'overload':
        station.currentLoad = station.capacity;
        station.status      = 'overloaded';
        break;
      case 'recover':
        station.currentLoad = Math.floor(station.capacity * 0.4);
        station.status      = 'busy';
        break;
      case 'offline':
        station.currentLoad = 0;
        station.status      = 'offline';
        break;
      case 'maintenance':
        station.currentLoad = 0;
        station.status      = 'maintenance';
        break;
    }

    const msg = `Station ${station.name} — ${body.action} event triggered`;
    activityLog.push({
      id:        `evt-${String(eventSeq++).padStart(3, '0')}`,
      type:      `station.${body.action}`,
      message:   msg,
      severity:  body.action === 'recover' ? 'success' : body.action === 'overload' ? 'critical' : 'warning',
      stationId,
      timestamp: now(),
    });
    if (activityLog.length > 50) activityLog.splice(0, activityLog.length - 50);

    return HttpResponse.json({ station: computeOverview(), message: msg });
  }),
];
