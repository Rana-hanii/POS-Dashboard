import { http, HttpResponse, passthrough } from 'msw';

// ── In-memory network simulation state ────────────────────────────────────────

type NetworkMode = 'normal' | 'slow' | 'offline';

let networkMode: NetworkMode = 'normal';

// ── Helpers ───────────────────────────────────────────────────────────────────

function slowDelay(): Promise<void> {
  const ms = 2_000 + Math.random() * 3_000; // 2–5 seconds
  return new Promise(r => setTimeout(r, ms));
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export const networkHandlers = [

  /**
   * GET /api/health
   * Used by NetworkStatusService.ping() every 30 s to detect silent disconnects.
   */
  http.get('/api/health', async () => {
    if (networkMode === 'offline') {
      // Simulate network loss — no response (connection refused equivalent)
      return new HttpResponse(null, { status: 503 });
    }

    if (networkMode === 'slow') {
      await slowDelay();
    }

    return HttpResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
  }),

  /**
   * HEAD /api/health
   * Used by NetworkStatusService.ping() — must mirror GET behaviour.
   */
  http.head('/api/health', async () => {
    if (networkMode === 'offline') {
      return new HttpResponse(null, { status: 503 });
    }

    if (networkMode === 'slow') {
      await slowDelay();
    }

    return new HttpResponse(null, { status: 200 });
  }),

  /**
   * POST /api/network/simulate
   * Dev-only: switch the simulated network mode.
   * Body: { mode: 'normal' | 'slow' | 'offline' }
   */
  http.post('/api/network/simulate', async ({ request }) => {
    const body = await request.json() as { mode?: NetworkMode } | null;
    const requested = body?.mode ?? 'normal';

    if (!['normal', 'slow', 'offline'].includes(requested)) {
      return HttpResponse.json({ error: 'Invalid mode' }, { status: 400 });
    }

    networkMode = requested;
    return HttpResponse.json({ mode: networkMode });
  }),

  /**
   * GET /api/network/status
   * Returns the current simulated network mode (dev tool utility).
   */
  http.get('/api/network/status', () => {
    return HttpResponse.json({ mode: networkMode });
  }),
];

/**
 * Exported getter — used by other handlers to apply slow-network delay
 * if needed (optional integration point).
 */
export function getNetworkMode(): NetworkMode {
  return networkMode;
}
