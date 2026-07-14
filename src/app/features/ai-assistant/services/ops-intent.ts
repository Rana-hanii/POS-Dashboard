import type { OpsIntent } from '../models/ai-ops-chat.model';

/** Pure intent classifier — shared by client aggregator and unit tests. */
export function detectOpsIntent(message: string, hint?: OpsIntent): OpsIntent {
  if (hint) return hint;
  const m = message.toLowerCase();
  if (/delay|late|overdue/.test(m)) return 'delayed_orders';
  if (/high.?priority|vip|urgent/.test(m)) return 'high_priority';
  if (/overload|which station/.test(m)) return 'station_overload';
  if (/kitchen|capacity|prep time|load/.test(m)) return 'kitchen_load';
  if (/delivery/.test(m)) return 'delivery_count';
  if (/cashier|staff|employee|who has the most/.test(m)) return 'cashier_leader';
  if (/revenue|sales.?today|how much/.test(m)) return 'revenue_today';
  if (/top.?sell|popular.?product|best.?sell/.test(m)) return 'top_products';
  if (/allerg/.test(m)) return 'allergy_warnings';
  if (/attention|immediate|critical.?order/.test(m)) return 'attention_needed';
  if (/summar|ops.?overview|today.?s operations/.test(m)) return 'ops_summary';
  if (/inventory|out of stock|stock alert/.test(m)) return 'inventory_alerts';
  if (/performance|employee/.test(m)) return 'employee_performance';
  if (/system.?health|sync|offline/.test(m)) return 'system_health';
  if (/notif/.test(m)) return 'notifications';
  return 'general';
}
