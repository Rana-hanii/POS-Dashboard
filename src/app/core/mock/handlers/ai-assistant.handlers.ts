/**
 * ai-assistant.handlers.ts — MSW handlers for the AI Order Assistant API.
 *
 * Endpoints:
 *   GET  /api/ai/orders/:orderId         — analyse an order (15% random failure)
 *   POST /api/ai/orders/:orderId/retry   — always succeeds, fresh recommendations
 *   POST /api/ai/orders/:orderId/refresh — bypasses cache, fresh analysis
 */

import { delay, http, HttpResponse } from 'msw';
import { findOrder } from '../mock-db';

// ── Response shape (matches AiAnalysisDto) ────────────────────────────────────

interface AiRecDto {
  id: string;
  type: string;
  severity: string;
  title: string;
  description: string;
  confidence: number;
  suggestedAction?: string;
  timestamp: string;
}

interface AiAnalysisResponse {
  orderId: string;
  summaryText: string;
  recommendations: AiRecDto[];
  confidenceScore: number;
  analyzedAt: string;
}

// ── Recommendation pool ───────────────────────────────────────────────────────

const now = () => new Date().toISOString();

const REC_POOL: Omit<AiRecDto, 'id' | 'timestamp'>[] = [
  {
    type: 'upsell', severity: 'info',
    title: 'Dessert Pairing Opportunity',
    description: 'Customer has not ordered dessert. Lava Fondant or Cheese Selection pair well with the current order.',
    confidence: 0.87,
    suggestedAction: 'Suggest Lava Fondant ($14) or Artisan Cheese Selection ($18) when presenting the main.',
  },
  {
    type: 'upsell', severity: 'info',
    title: 'Wine Upgrade Available',
    description: 'Current steak order is an excellent pairing candidate for a premium bottle.',
    confidence: 0.82,
    suggestedAction: 'Offer Chateau Margaux 2015 by the glass ($45) or recommend Barolo ($110 bottle).',
  },
  {
    type: 'upsell', severity: 'success',
    title: 'Combo Upgrade Available',
    description: 'Takeaway order can be upgraded to a combo (fries + drink) at minimal cost.',
    confidence: 0.91,
    suggestedAction: 'Offer combo upgrade at counter before order is confirmed — 76% acceptance rate historically.',
  },
  {
    type: 'allergy', severity: 'critical',
    title: 'Nut Allergy Risk Detected',
    description: 'Truffle Pappardelle contains pine nuts. Customer order notes state "No nuts".',
    confidence: 0.96,
    suggestedAction: 'Confirm with kitchen to prepare nut-free version. Alert Chef immediately.',
  },
  {
    type: 'allergy', severity: 'warning',
    title: 'Shellfish Content Check',
    description: 'Lobster Bisque contains shellfish allergens. No allergy profile on file for this customer.',
    confidence: 0.78,
    suggestedAction: 'Verbally confirm with customer before serving. Note response on order.',
  },
  {
    type: 'kitchen', severity: 'warning',
    title: 'Approaching Time Threshold',
    description: 'Order is approaching the 25-minute preparation threshold. Kitchen team should be alerted.',
    confidence: 0.85,
    suggestedAction: 'Alert server and expedite kitchen station. Customer should be updated if delay exceeds 30 min.',
  },
  {
    type: 'kitchen', severity: 'critical',
    title: 'Grill Station Overloaded',
    description: 'Grill station is currently at 140% capacity. High risk of delay for all steak items.',
    confidence: 0.89,
    suggestedAction: 'Route to secondary grill station or pre-emptively set customer expectation to +10 minutes.',
  },
  {
    type: 'kitchen', severity: 'info',
    title: 'Parallel Preparation Possible',
    description: 'Starter and main can be prepared in parallel, reducing estimated total time by 8 minutes.',
    confidence: 0.76,
    suggestedAction: 'Coordinate cold station to begin salad while grill prepares protein.',
  },
  {
    type: 'delivery', severity: 'warning',
    title: 'Tight Delivery Window',
    description: 'Delivery address is 8 minutes away. Current preparation pace suggests borderline on-time arrival.',
    confidence: 0.88,
    suggestedAction: 'Prioritize packing. Target ready-by time is in 10 minutes.',
  },
  {
    type: 'delivery', severity: 'info',
    title: 'Driver Approaching',
    description: 'Assigned driver is currently 4 minutes from the restaurant. Order should be ready for handoff.',
    confidence: 0.93,
    suggestedAction: 'Expedite final plating and packaging. Alert expo station.',
  },
  {
    type: 'customer', severity: 'success',
    title: 'VIP Loyalty Status',
    description: 'Customer has visited 12 times this quarter — Platinum tier. Special treatment is expected.',
    confidence: 0.95,
    suggestedAction: 'Offer complimentary amuse-bouche and introduce to Floor Manager on exit.',
  },
  {
    type: 'customer', severity: 'info',
    title: 'First-Time Visit',
    description: 'No previous order history found. Guided menu recommendations may improve experience.',
    confidence: 0.72,
    suggestedAction: 'Server should introduce signature dishes and ask about dietary preferences proactively.',
  },
  {
    type: 'customer', severity: 'info',
    title: 'Regular Customer Pattern',
    description: 'Customer typically orders Wagyu and a wine pairing. Current selection matches historical preference.',
    confidence: 0.84,
    suggestedAction: 'Proactively offer preferred Barolo pairing without prompting.',
  },
  {
    type: 'operations', severity: 'warning',
    title: 'Possible Duplicate Order',
    description: 'A similar order was placed from the same table 12 minutes ago. Verify this is not a duplicate.',
    confidence: 0.67,
    suggestedAction: 'Cross-check with host station and confirm with server before processing.',
  },
  {
    type: 'operations', severity: 'info',
    title: 'Peak Hour Congestion',
    description: 'Dining room at 94% capacity. Service times may be impacted across all tables.',
    confidence: 0.82,
    suggestedAction: 'Pre-emptively inform customer of 25–30 min wait time on greeting.',
  },
  {
    type: 'warning', severity: 'critical',
    title: 'Payment Verification Required',
    description: 'Delivery order with no prior customer record and high-value items. Verify payment authorization.',
    confidence: 0.73,
    suggestedAction: 'Confirm payment authorization before sending order to kitchen.',
  },
  {
    type: 'warning', severity: 'warning',
    title: 'Multiple Modifications Detected',
    description: 'This order was modified 3 times in under 5 minutes — possible customer indecision or system error.',
    confidence: 0.69,
    suggestedAction: 'Call customer to confirm final order before sending to kitchen.',
  },
  {
    type: 'info', severity: 'info',
    title: 'Estimated Prep Time',
    description: 'Based on current kitchen load and item complexity, estimated preparation time is 18–22 minutes.',
    confidence: 0.88,
  },
  {
    type: 'info', severity: 'success',
    title: 'Order Complexity Low',
    description: 'This order has low preparation complexity. Kitchen can comfortably handle within standard time.',
    confidence: 0.91,
  },
];

// ── Per-order seeded analysis ─────────────────────────────────────────────────

type SeededAnalysis = { summaryText: string; recIndices: number[]; score: number };

const SEEDED: Record<string, SeededAnalysis> = {
  'ord-001': {
    summaryText: 'James Morrison is a first-time customer at Table 12 with a priority steak order. High-value ticket at $107. Strong upsell opportunity for dessert and wine pairing. Kitchen grill station should be monitored given current load. A positive first impression here is critical for repeat business.',
    recIndices: [11, 1, 6, 17],
    score: 0.89,
  },
  'ord-002': {
    summaryText: 'Emily Chen at Table 08 has ordered Truffle Tagliatelle with a nut allergy note. Critical allergy risk detected in the order. Kitchen must prepare a nut-free variant. Dessert upsell opportunity exists. Overall risk level: medium due to allergy flag.',
    recIndices: [3, 0, 14, 17],
    score: 0.92,
  },
  'ord-003': {
    summaryText: 'Robert Silva at Table 22 has been in preparation for 25 minutes — approaching the threshold. Kitchen delay of 8 minutes already recorded. Expedite action is recommended. Server Marcus P. should proactively update the table to manage expectations and prevent a poor experience.',
    recIndices: [5, 6, 7, 14],
    score: 0.85,
  },
  'ord-007': {
    summaryText: 'William Davis is a VIP platinum customer at Table 04 with an exceptional high-value order including premium wine. Complimentary treatment is expected. A dessert wine pairing recommendation would complement the dining experience. Monitor kitchen timing — table expects premium service standards.',
    recIndices: [10, 1, 6, 18],
    score: 0.94,
  },
  'ord-008': {
    summaryText: 'Lobster Bisque and Sea Bass order at Table 05. Shellfish allergy check recommended before service. Order complexity is moderate — cold and hot items require synchronized plating. Table-side Sea Bass service should be pre-coordinated with the floor team.',
    recIndices: [4, 7, 17, 18],
    score: 0.81,
  },
  'ord-010': {
    summaryText: 'Walk-in takeaway at Bar 02. Simple order with strong combo upgrade potential. Historical data shows 76% acceptance rate for combo offers at this price point. Low preparation complexity — kitchen should have this ready in under 10 minutes.',
    recIndices: [2, 18, 14],
    score: 0.88,
  },
  'ord-014': {
    summaryText: 'Amir Hassan delivery order to Delivery 7. Customer has a nut allergy note on the Truffle Pappardelle. Delivery window is tight — driver assigned. Preparation should be prioritized. Allergy risk must be resolved with kitchen before packaging.',
    recIndices: [3, 8, 9, 15],
    score: 0.91,
  },
};

// ── In-memory cache (invalidated by refresh) ──────────────────────────────────

const aiCache = new Map<string, AiAnalysisResponse>();

// ── Helpers ───────────────────────────────────────────────────────────────────

function pickRecs(indices: number[]): AiRecDto[] {
  return indices.map((idx, i) => {
    const template = REC_POOL[idx]!;
    return {
      id:              `rec-${Date.now()}-${i}`,
      timestamp:       now(),
      ...template,
    };
  });
}

function pickRandomRecs(count = 3): AiRecDto[] {
  const shuffled = [...REC_POOL].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map((r, i) => ({
    id:        `rec-${Date.now()}-${i}`,
    timestamp: now(),
    ...r,
  }));
}

function buildGenericAnalysis(orderId: string): AiAnalysisResponse {
  let order: ReturnType<typeof findOrder> | null = null;
  try { order = findOrder(orderId); } catch { /* unknown orderId */ }

  const summaryText = order
    ? `Analyzing order #${order.orderNumber} for ${order.customerName}. ` +
      `${order.items.length} item${order.items.length !== 1 ? 's' : ''} detected. ` +
      `Current status: ${order.status}. Preparation time and kitchen load are within acceptable thresholds. ` +
      `Review the recommendations below for optimization opportunities.`
    : 'Order analysis complete. Multiple optimization opportunities identified. Review recommendations below.';

  return {
    orderId,
    summaryText,
    recommendations: pickRandomRecs(3),
    confidenceScore:  0.72 + Math.random() * 0.2,
    analyzedAt:       now(),
  };
}

function buildAnalysis(orderId: string, forceRefresh = false): AiAnalysisResponse {
  if (!forceRefresh && aiCache.has(orderId)) {
    return aiCache.get(orderId)!;
  }

  const seeded = SEEDED[orderId];
  const response: AiAnalysisResponse = seeded
    ? {
        orderId,
        summaryText:     seeded.summaryText,
        recommendations: pickRecs(seeded.recIndices),
        confidenceScore: seeded.score,
        analyzedAt:      now(),
      }
    : buildGenericAnalysis(orderId);

  aiCache.set(orderId, response);
  return response;
}

const AI_LATENCY = () => delay(800 + Math.random() * 1200);

// ── Handlers ──────────────────────────────────────────────────────────────────

export const aiAssistantHandlers = [

  /** GET /api/ai/orders/:orderId — analyse with 15% random failure simulation. */
  http.get('/api/ai/orders/:orderId', async ({ params }) => {
    await AI_LATENCY();

    if (Math.random() < 0.15) {
      return new HttpResponse(JSON.stringify({ message: 'AI service temporarily unavailable.' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orderId  = params['orderId'] as string;
    const analysis = buildAnalysis(orderId);
    return HttpResponse.json(analysis);
  }),

  /** POST /api/ai/orders/:orderId/retry — always succeeds (no random failure). */
  http.post('/api/ai/orders/:orderId/retry', async ({ params }) => {
    await AI_LATENCY();
    const orderId  = params['orderId'] as string;
    const analysis = buildAnalysis(orderId, true);
    return HttpResponse.json(analysis);
  }),

  /** POST /api/ai/orders/:orderId/refresh — bypass cache, fresh analysis. */
  http.post('/api/ai/orders/:orderId/refresh', async ({ params }) => {
    await AI_LATENCY();
    const orderId  = params['orderId'] as string;
    const analysis = buildAnalysis(orderId, true); // forceRefresh = true
    return HttpResponse.json(analysis);
  }),
];
