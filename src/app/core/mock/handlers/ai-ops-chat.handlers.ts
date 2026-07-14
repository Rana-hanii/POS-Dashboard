import { http, HttpResponse, delay } from 'msw';

import type { OpsChatRequestDto, OpsChatResponseDto, OpsConversationDto } from '../../../features/ai-assistant/dto/ai-ops-chat.dto';
import type { AiOpsContextSnapshot, OpsIntent, OpsResponseBlock } from '../../../features/ai-assistant/models/ai-ops-chat.model';
import { DEFAULT_SUGGESTED_PROMPTS } from '../../../features/ai-assistant/models/ai-ops-chat.model';

const LATENCY = () => delay(400 + Math.random() * 1400);

/** In-memory conversation store for MSW session. */
const conversations = new Map<string, OpsConversationDto>();

function detectIntent(message: string, hint?: OpsIntent): OpsIntent {
  if (hint) return hint;
  const m = message.toLowerCase();
  if (/delay|late|overdue/.test(m)) return 'delayed_orders';
  if (/high.?priority|vip|urgent/.test(m)) return 'high_priority';
  if (/overload|which station/.test(m)) return 'station_overload';
  if (/kitchen|capacity|prep|load/.test(m)) return 'kitchen_load';
  if (/delivery/.test(m)) return 'delivery_count';
  if (/cashier|staff|who has the most/.test(m)) return 'cashier_leader';
  if (/revenue|sales.?today|how much/.test(m)) return 'revenue_today';
  if (/top.?sell|popular|best.?sell/.test(m)) return 'top_products';
  if (/allerg/.test(m)) return 'allergy_warnings';
  if (/attention|immediate/.test(m)) return 'attention_needed';
  if (/summar|operations/.test(m)) return 'ops_summary';
  if (/inventory|out of stock|stock/.test(m)) return 'inventory_alerts';
  if (/performance|employee/.test(m)) return 'employee_performance';
  if (/system.?health|sync/.test(m)) return 'system_health';
  if (/notif/.test(m)) return 'notifications';
  return 'general';
}

function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function buildResponse(
  intent: OpsIntent,
  ctx: AiOpsContextSnapshot,
  conversationId: string,
): OpsChatResponseDto {
  const messageId = `msg-ai-${Date.now()}`;
  const steps = [
    'Analyzing Orders…',
    'Checking Kitchen…',
    'Reviewing Inventory…',
    'Generating Summary…',
  ];

  let markdown = '';
  let blocks: OpsResponseBlock[] = [];
  let followUps: string[] = [];
  let titleSuggestion = 'Operations insight';

  switch (intent) {
    case 'delayed_orders': {
      const rows = ctx.orders.delayed;
      titleSuggestion = 'Delayed orders';
      markdown = rows.length
        ? `## Delayed Orders\n\nFound **${rows.length}** delayed order(s) requiring attention.`
        : '## Delayed Orders\n\nNo delayed orders right now — kitchen is on track.';
      blocks = rows.length
        ? [{
            type: 'table',
            title: 'Delayed Orders',
            columns: [
              { key: 'id', label: 'Order' },
              { key: 'channel', label: 'Channel' },
              { key: 'cashier', label: 'Cashier' },
              { key: 'priority', label: 'Priority' },
              { key: 'ageMinutes', label: 'Age (min)' },
            ],
            rows: rows.map(r => ({
              id: r.id,
              channel: r.channel,
              cashier: r.cashier,
              priority: r.priority,
              ageMinutes: r.ageMinutes,
            })),
          }]
        : [];
      followUps = ['Which station is overloaded?', 'Show high priority orders.', "Summarize today's operations."];
      break;
    }
    case 'high_priority': {
      const rows = ctx.orders.highPriority;
      titleSuggestion = 'High priority orders';
      markdown = `## High Priority Orders\n\n**${rows.length}** VIP/priority tickets are active.`;
      blocks = [{
        type: 'table',
        title: 'Priority Queue',
        columns: [
          { key: 'id', label: 'Order' },
          { key: 'channel', label: 'Channel' },
          { key: 'status', label: 'Status' },
        ],
        rows: rows.map(r => ({ id: r.id, channel: r.channel, status: r.status })),
      }];
      followUps = ['Which orders are delayed?', 'What is the current kitchen load?'];
      break;
    }
    case 'station_overload': {
      const station = [...ctx.kitchen.stations].sort(
        (a, b) => b.utilizationPercent - a.utilizationPercent,
      )[0];
      titleSuggestion = 'Station capacity';
      if (station) {
        const delay = Math.max(0, Math.round((station.utilizationPercent - 70) * 0.4));
        markdown = `## Station Alert\n\n**${station.name}** is the hottest station at **${station.utilizationPercent}%** capacity.`;
        blocks = [{
          type: 'station',
          name: station.name,
          utilizationPercent: station.utilizationPercent,
          activeOrders: station.currentLoad,
          estimatedDelayMinutes: delay,
          status: station.status,
        }, {
          type: 'link',
          label: 'Open Kitchen Monitor',
          route: '/kitchen',
        }];
      } else {
        markdown = '## Station Alert\n\nStation data is not loaded yet. Open Kitchen to refresh.';
      }
      followUps = ['What is the current kitchen load?', 'Which orders are delayed?'];
      break;
    }
    case 'kitchen_load': {
      titleSuggestion = 'Kitchen status';
      markdown = `## Kitchen Load\n\nOverall load is **${ctx.kitchen.loadPercent}%** (${ctx.kitchen.status}).\n\n- Queue: **${ctx.kitchen.queueLength}** tickets\n- Avg prep: **${ctx.kitchen.avgPrepMinutes.toFixed(1)} min**\n- Overloaded: **${ctx.kitchen.isOverloaded ? 'Yes' : 'No'}**`;
      blocks = [{
        type: 'kpi',
        title: 'Kitchen KPIs',
        items: [
          { label: 'Load', value: `${ctx.kitchen.loadPercent}%`, tone: ctx.kitchen.loadPercent >= 90 ? 'error' : ctx.kitchen.loadPercent >= 70 ? 'warning' : 'success' },
          { label: 'Queue', value: String(ctx.kitchen.queueLength) },
          { label: 'Avg Prep', value: `${ctx.kitchen.avgPrepMinutes.toFixed(1)}m` },
        ],
      }, {
        type: 'link',
        label: 'Open Kitchen',
        route: '/kitchen',
      }];
      followUps = ['Which station is overloaded?', 'Show delayed orders.'];
      break;
    }
    case 'delivery_count': {
      const count = ctx.orders.byChannel['delivery'] ?? 0;
      titleSuggestion = 'Delivery orders';
      markdown = `## Delivery Channel\n\nThere are **${count}** active delivery orders.`;
      blocks = [{
        type: 'kpi',
        title: 'Active by Channel',
        items: Object.entries(ctx.orders.byChannel).map(([label, value]) => ({
          label,
          value: String(value),
        })),
      }];
      followUps = ['Show high priority orders.', 'Which cashier has the most orders?'];
      break;
    }
    case 'cashier_leader':
    case 'employee_performance': {
      const leaders = ctx.orders.byCashier.length
        ? ctx.orders.byCashier
        : ctx.reports.topStaff.map(s => ({ name: s.name, count: s.ordersHandled }));
      const top = leaders[0];
      titleSuggestion = 'Staff performance';
      markdown = top
        ? `## Cashier Leaderboard\n\n**${top.name}** is leading with **${top.count}** active/handled orders.`
        : '## Cashier Leaderboard\n\nNo staff activity available yet.';
      blocks = [{
        type: 'table',
        title: 'Staff',
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'count', label: 'Orders' },
        ],
        rows: leaders.slice(0, 8).map(l => ({ name: l.name, count: l.count })),
      }];
      followUps = ["Show today's revenue.", "Summarize today's operations."];
      break;
    }
    case 'revenue_today': {
      const rev = ctx.reports.revenueCents || ctx.overview.revenueCents;
      titleSuggestion = "Today's revenue";
      markdown = `## Today's Revenue\n\nCurrent tracked revenue: **${money(rev)}**.`;
      blocks = [{
        type: 'kpi',
        title: 'Revenue Snapshot',
        items: [
          { label: 'Revenue', value: money(rev), tone: 'success' },
          { label: 'Orders', value: String(ctx.overview.orderCount || ctx.reports.completedOrders) },
          { label: 'Avg Ticket', value: money(ctx.overview.avgTicketCents) },
        ],
      }, {
        type: 'link',
        label: 'Open Reports',
        route: '/reports',
      }];
      followUps = ['What products are selling the most?', "Summarize today's operations."];
      break;
    }
    case 'top_products': {
      const items = ctx.overview.popularItems;
      titleSuggestion = 'Top products';
      markdown = items.length
        ? `## Top Selling Products\n\nLeading item: **${items[0].name}** (${items[0].qtySold} sold).`
        : '## Top Selling Products\n\nPopular items data is not loaded. Visit Overview to refresh.';
      blocks = items.length
        ? [{
            type: 'table',
            title: 'Popular Items',
            columns: [
              { key: 'name', label: 'Product' },
              { key: 'qtySold', label: 'Qty' },
            ],
            rows: items.map(i => ({ name: i.name, qtySold: i.qtySold })),
          }]
        : [];
      followUps = ['Are there any inventory alerts?', "Show today's revenue."];
      break;
    }
    case 'allergy_warnings': {
      const allergies = ctx.notifications.allergies;
      titleSuggestion = 'Allergy warnings';
      markdown = allergies.length
        ? `## Allergy Warnings\n\n**${allergies.length}** allergy-related notification(s) found.`
        : '## Allergy Warnings\n\nNo explicit allergy alerts in the notification feed right now.';
      blocks = allergies.length
        ? [{
            type: 'table',
            title: 'Allergy Notifications',
            columns: [
              { key: 'title', label: 'Title' },
              { key: 'body', label: 'Details' },
            ],
            rows: allergies.map(a => ({ title: a.title, body: a.body })),
          }]
        : [{ type: 'badge', label: 'No allergy alerts', tone: 'success' }];
      followUps = ['Which orders require immediate attention?', 'Show high priority orders.'];
      break;
    }
    case 'attention_needed': {
      titleSuggestion = 'Needs attention';
      markdown = `## Immediate Attention\n\n- Delayed orders: **${ctx.orders.delayed.length}**\n- High priority: **${ctx.orders.highPriority.length}**\n- Kitchen overloaded: **${ctx.kitchen.isOverloaded ? 'Yes' : 'No'}**\n- Critical alerts: **${ctx.notifications.critical.length}**`;
      blocks = [
        {
          type: 'kpi',
          title: 'Attention Queue',
          items: [
            { label: 'Delayed', value: String(ctx.orders.delayed.length), tone: ctx.orders.delayed.length ? 'error' : 'success' },
            { label: 'Priority', value: String(ctx.orders.highPriority.length), tone: 'warning' },
            { label: 'Kitchen', value: `${ctx.kitchen.loadPercent}%`, tone: ctx.kitchen.isOverloaded ? 'error' : 'default' },
          ],
        },
        { type: 'link', label: 'Open Live Orders', route: '/orders' },
      ];
      followUps = ['Which orders are delayed?', 'Which station is overloaded?'];
      break;
    }
    case 'inventory_alerts': {
      titleSuggestion = 'Inventory alerts';
      markdown = `## Inventory Alerts\n\n**${ctx.inventory.lowStockCount}** out-of-stock product(s) in the current catalog view.`;
      blocks = ctx.inventory.outOfStock.length
        ? [{
            type: 'table',
            title: 'Out of Stock',
            columns: [
              { key: 'name', label: 'Product' },
              { key: 'sku', label: 'SKU' },
              { key: 'category', label: 'Category' },
            ],
            rows: ctx.inventory.outOfStock.map(p => ({
              name: p.name,
              sku: p.sku,
              category: p.category,
            })),
          }]
        : [{ type: 'badge', label: 'Stock healthy', tone: 'success' }];
      followUps = ['What products are selling the most?', 'Open inventory alerts again.'];
      break;
    }
    case 'system_health':
    case 'notifications': {
      titleSuggestion = 'System health';
      markdown = `## System Health\n\n- Unread notifications: **${ctx.notifications.unreadCount}**\n- Critical/warning alerts: **${ctx.notifications.critical.length}**\n- Snapshot generated: \`${ctx.generatedAt}\``;
      blocks = [
        {
          type: 'kpi',
          title: 'Health',
          items: [
            { label: 'Unread', value: String(ctx.notifications.unreadCount) },
            { label: 'Alerts', value: String(ctx.notifications.critical.length), tone: ctx.notifications.critical.length ? 'warning' : 'success' },
            { label: 'Kitchen', value: ctx.kitchen.status },
          ],
        },
        { type: 'link', label: 'Open Notifications', route: '/notifications' },
      ];
      followUps = ["Summarize today's operations.", 'Are there any allergy warnings?'];
      break;
    }
    case 'ops_summary':
    default: {
      titleSuggestion = 'Operations summary';
      const rev = ctx.reports.revenueCents || ctx.overview.revenueCents;
      markdown = [
        `## Today's Operations Summary`,
        ``,
        `- **Revenue:** ${money(rev)}`,
        `- **Active orders:** ${ctx.orders.active}`,
        `- **Delayed:** ${ctx.orders.delayed.length}`,
        `- **Kitchen:** ${ctx.kitchen.loadPercent}% (${ctx.kitchen.status})`,
        `- **Top product:** ${ctx.overview.popularItems[0]?.name ?? 'n/a'}`,
        `- **Unread alerts:** ${ctx.notifications.unreadCount}`,
        ``,
        `### Recommendations`,
        ctx.orders.delayed.length ? '- Escalate delayed tickets immediately.' : '- Order timing looks healthy.',
        ctx.kitchen.isOverloaded ? '- Rebalance station load; grill/fryer may need backup.' : '- Kitchen capacity is within range.',
        ctx.inventory.lowStockCount ? '- Restock out-of-stock menu items.' : '- Inventory alerts are clear.',
      ].join('\n');
      blocks = [
        {
          type: 'kpi',
          title: 'Ops Snapshot',
          items: [
            { label: 'Revenue', value: money(rev), tone: 'success' },
            { label: 'Active', value: String(ctx.orders.active) },
            { label: 'Kitchen', value: `${ctx.kitchen.loadPercent}%` },
          ],
        },
        { type: 'link', label: 'Open Overview', route: '/overview' },
        { type: 'link', label: 'Open Kitchen', route: '/kitchen' },
      ];
      followUps = ['Which orders are delayed?', 'Which station is overloaded?', "Show today's revenue."];
      break;
    }
  }

  return {
    conversationId,
    messageId,
    intent,
    thinkingSteps: steps,
    markdown,
    blocks,
    followUps,
    titleSuggestion,
  };
}

export const aiOpsChatHandlers = [
  http.get('/api/ai/prompts', async () => {
    await LATENCY();
    return HttpResponse.json({ prompts: DEFAULT_SUGGESTED_PROMPTS });
  }),

  http.get('/api/ai/history', async () => {
    await LATENCY();
    return HttpResponse.json({
      conversations: [...conversations.values()].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    });
  }),

  http.post('/api/ai/conversation', async ({ request }) => {
    await LATENCY();
    const body = (await request.json()) as OpsConversationDto;
    conversations.set(body.id, body);
    return HttpResponse.json(body);
  }),

  http.post('/api/ai/chat', async ({ request }) => {
    await LATENCY();

    // 8% simulated failure for retry UX
    if (Math.random() < 0.08) {
      return HttpResponse.json(
        { message: 'AI service temporarily unavailable' },
        { status: 503 },
      );
    }

    const body = (await request.json()) as OpsChatRequestDto;
    const intent = detectIntent(body.message, body.intentHint);
    const conversationId = body.conversationId ?? `conv-${Date.now()}`;
    const response = buildResponse(intent, body.context, conversationId);

    const existing = conversations.get(conversationId);
    const now = new Date().toISOString();
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      role: 'user' as const,
      content: body.message,
      createdAt: now,
    };
    const aiMsg = {
      id: response.messageId,
      role: 'assistant' as const,
      content: response.markdown,
      createdAt: now,
      blocks: response.blocks,
      followUps: response.followUps,
    };

    conversations.set(conversationId, {
      id: conversationId,
      title: existing?.title ?? response.titleSuggestion ?? 'Conversation',
      messages: [...(existing?.messages ?? []), userMsg, aiMsg],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      pinned: existing?.pinned ?? false,
    });

    return HttpResponse.json(response);
  }),
];
