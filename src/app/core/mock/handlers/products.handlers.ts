import { http, HttpResponse } from 'msw';

import { mockDb } from '../mock-db';

// ── In-memory analytics log ────────────────────────────────────────────────────
const analyticsLog: Array<{
  query: string;
  resultCount: number;
  durationMs: number;
  timestamp: string;
}> = [];

// ── Helpers ───────────────────────────────────────────────────────────────────

function LATENCY(): Promise<void> {
  const ms = 150 + Math.random() * 200;
  return new Promise(r => setTimeout(r, ms));
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export const productsHandlers = [

  /**
   * GET /api/products/search
   * Query params: q, categories (repeated), inStockOnly, page (1-based), limit
   */
  http.get('/api/products/search', async ({ request }) => {
    await LATENCY();
    const url        = new URL(request.url);
    const q          = (url.searchParams.get('q') ?? '').toLowerCase().trim();
    const categories = url.searchParams.getAll('categories');
    const inStockOnly = url.searchParams.get('inStockOnly') === 'true';
    const page       = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
    const limit      = Math.max(1, Math.min(50, Number(url.searchParams.get('limit') ?? '20')));

    let items = [...mockDb.menuItems];

    // ── Text search (name | sku | barcode | description) ──────────────────────
    if (q) {
      items = items.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.description.toLowerCase().includes(q),
      );
    }

    // ── Category filter ────────────────────────────────────────────────────────
    if (categories.length > 0) {
      items = items.filter(p => categories.includes(p.category));
    }

    // ── In-stock filter ────────────────────────────────────────────────────────
    if (inStockOnly) {
      items = items.filter(p => p.inStock);
    }

    // ── Pagination ─────────────────────────────────────────────────────────────
    const total   = items.length;
    const start   = (page - 1) * limit;
    const slice   = items.slice(start, start + limit);
    const hasMore = start + limit < total;

    return HttpResponse.json({
      products: slice,
      total,
      page,
      hasMore,
    });
  }),

  /**
   * GET /api/categories
   * Returns distinct categories with product counts.
   */
  http.get('/api/categories', async () => {
    await LATENCY();

    const countMap = new Map<string, number>();
    for (const item of mockDb.menuItems) {
      countMap.set(item.category, (countMap.get(item.category) ?? 0) + 1);
    }

    const categories = Array.from(countMap.entries()).map(([name, count]) => ({
      id:    name.toLowerCase().replace(/\s+/g, '-'),
      name,
      count,
    }));

    return HttpResponse.json(categories);
  }),

  /**
   * POST /api/search/analytics
   * Fire-and-forget event sink. Always returns 204.
   */
  http.post('/api/search/analytics', async ({ request }) => {
    const body = await request.json() as {
      query: string;
      resultCount: number;
      durationMs: number;
      timestamp: string;
    } | null;

    if (body) {
      analyticsLog.push(body);
      if (analyticsLog.length > 200) analyticsLog.splice(0, analyticsLog.length - 200);
    }

    return new HttpResponse(null, { status: 204 });
  }),
];
