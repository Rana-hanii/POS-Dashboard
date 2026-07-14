import { http, HttpResponse, delay } from 'msw';
import {
  createOrderFromInput,
  findOrder,
  generateRandomOrder,
  mockDb,
  MockOrder,
  OrderStatus,
  updateOrderStatus,
} from '../mock-db';
import type { CreateOrderInput, OrderPriority, OrderType } from '../mock-db';

const LATENCY = () => delay(150 + Math.random() * 250);

// ── Type guards ────────────────────────────────────────────────────────────────

function matchesSearch(order: MockOrder, search: string): boolean {
  const q = search.toLowerCase().trim();
  return (
    String(order.orderNumber).includes(q) ||
    order.customerName.toLowerCase().includes(q) ||
    (order.phoneNumber?.toLowerCase().includes(q) ?? false) ||
    order.tableNumber.toLowerCase().includes(q)
  );
}

export const ordersHandlers = [
  /** GET /api/orders — supports channel, priority, search, sort query params. */
  http.get('/api/orders', async ({ request }) => {
    await LATENCY();

    const url      = new URL(request.url);
    const channel  = url.searchParams.get('channel')  as OrderType    | null;
    const priority = url.searchParams.get('priority') as OrderPriority | null;
    const search   = url.searchParams.get('search')   ?? '';
    const sort     = url.searchParams.get('sort')     ?? 'newest';

    let orders = [...mockDb.orders];

    if (channel)  orders = orders.filter(o => o.type     === channel);
    if (priority) orders = orders.filter(o => o.priority === priority);
    if (search)   orders = orders.filter(o => matchesSearch(o, search));

    switch (sort) {
      case 'oldest':
        orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        break;
      case 'priority':
        const pRank: Record<string, number> = { vip: 0, priority: 1, normal: 2 };
        orders.sort((a, b) => (pRank[a.priority] ?? 2) - (pRank[b.priority] ?? 2));
        break;
      case 'waiting-time':
        orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        break;
      case 'newest':
      default:
        orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }

    return HttpResponse.json({ orders, total: orders.length });
  }),

  /** GET /api/orders/:id — single order detail. */
  http.get('/api/orders/:id', async ({ params }) => {
    await LATENCY();
    try {
      const order = findOrder(params['id'] as string);
      return HttpResponse.json(order);
    } catch {
      return new HttpResponse(null, { status: 404 });
    }
  }),

  /** PATCH /api/orders/:id/status — advance order status. */
  http.patch('/api/orders/:id/status', async ({ params, request }) => {
    await LATENCY();
    const body = await request.json() as { status: OrderStatus };
    try {
      const updated = updateOrderStatus(params['id'] as string, body.status);
      return HttpResponse.json(updated);
    } catch {
      return new HttpResponse(null, { status: 404 });
    }
  }),

  /** POST /api/orders — create a new order from cashier input. Must be before /:id routes. */
  http.post('/api/orders', async ({ request }) => {
    await LATENCY();
    const body = await request.json() as CreateOrderInput;
    const order = createOrderFromInput(body);
    return HttpResponse.json(order, { status: 201 });
  }),

  /** POST /api/orders/:id/cancel — soft-cancel an order. */
  http.post('/api/orders/:id/cancel', async ({ params }) => {
    await LATENCY();
    try {
      const order = findOrder(params['id'] as string);
      updateOrderStatus(order.id, 'completed');
      (order as { isCancelled: boolean }).isCancelled = true;
      return HttpResponse.json(order);
    } catch {
      return new HttpResponse(null, { status: 404 });
    }
  }),

  /** POST /api/orders/random — generate and return a random new order. */
  http.post('/api/orders/random', async () => {
    await LATENCY();
    const order = generateRandomOrder();
    return HttpResponse.json(order, { status: 201 });
  }),
];
