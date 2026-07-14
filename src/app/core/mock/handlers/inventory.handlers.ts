import { http, HttpResponse, delay } from 'msw';
import { mockDb } from '../mock-db';

const LATENCY = () => delay(100 + Math.random() * 150);

export const inventoryHandlers = [
  /** Popular items — sorted by qtySold, period-scaled. Must be before /api/inventory/:id wildcard. */
  http.get('/api/inventory/popular', async ({ request }) => {
    await LATENCY();
    const url    = new URL(request.url);
    const period = url.searchParams.get('period') ?? 'today';

    /** Multiplier applied to qty and revenue to simulate weekly / monthly totals. */
    const multiplier = period === 'month' ? 30 : period === 'week' ? 7 : 1;

    /** Trend adjustments per period — weekly/monthly smooth out daily spikes. */
    const trendDampener = period === 'month' ? 0.5 : period === 'week' ? 0.75 : 1;

    const sorted = [...mockDb.menuItems]
      .sort((a, b) => b.qtySold - a.qtySold)
      .slice(0, 5)
      .map(item => ({
        ...item,
        qtySold:      Math.round(item.qtySold * multiplier),
        revenueCents: Math.round(item.qtySold * multiplier * item.priceCents),
        trendPercent: Math.round(item.trendPercent * trendDampener),
      }));
    return HttpResponse.json({ items: sorted });
  }),

  http.get('/api/inventory', async ({ request }) => {
    await LATENCY();
    const url      = new URL(request.url);
    const query    = url.searchParams.get('q')?.toLowerCase() ?? '';
    const category = url.searchParams.get('category') ?? '';

    let items = mockDb.menuItems;

    if (query) {
      items = items.filter(
        item =>
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.sku.toLowerCase().includes(query),
      );
    }

    if (category) {
      items = items.filter(item => item.category === category);
    }

    return HttpResponse.json({ items, total: items.length });
  }),

  http.get('/api/inventory/:id', async ({ params }) => {
    await LATENCY();
    const item = mockDb.menuItems.find(i => i.id === params['id']);
    if (!item) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(item);
  }),

  http.patch('/api/inventory/:id', async ({ params, request }) => {
    await LATENCY();
    const body = await request.json() as { inStock?: boolean };
    const index = mockDb.menuItems.findIndex(i => i.id === params['id']);
    if (index === -1) return new HttpResponse(null, { status: 404 });

    const updated = { ...mockDb.menuItems[index], ...body };
    (mockDb.menuItems as typeof mockDb.menuItems[0][])[index] = updated;
    return HttpResponse.json(updated);
  }),
];
