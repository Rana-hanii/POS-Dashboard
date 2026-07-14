import { inject, Injectable } from '@angular/core';

import { OrdersFacade } from '../../orders/facade/orders.facade';
import { KitchenFacade } from '../../kitchen/facade/kitchen.facade';
import { OverviewFacade } from '../../overview/facade/overview.facade';
import { ReportsFacade } from '../../reports/facade/reports.facade';
import { ProductSearchFacade } from '../../inventory/facade/product-search.facade';
import { NotificationsFacade } from '../../notifications/facade/notifications.facade';
import type { AiOpsContextSnapshot, OpsIntent } from '../models/ai-ops-chat.model';
import { detectOpsIntent } from './ops-intent';

@Injectable({ providedIn: 'root' })
export class AiContextAggregator {
  private readonly orders = inject(OrdersFacade);
  private readonly kitchen = inject(KitchenFacade);
  private readonly overview = inject(OverviewFacade);
  private readonly reports = inject(ReportsFacade);
  private readonly inventory = inject(ProductSearchFacade);
  private readonly notifications = inject(NotificationsFacade);

  detectIntent(message: string, hint?: OpsIntent): OpsIntent {
    return detectOpsIntent(message, hint);
  }

  buildSnapshot(): AiOpsContextSnapshot {
    const orders = this.orders.orders();
    const now = Date.now();
    const activeStatuses = new Set(['new', 'in-progress', 'ready', 'delivered']);

    const delayed = orders
      .filter(o => activeStatuses.has(o.status) && (o.kitchenDelayMinutes ?? 0) > 0)
      .map(o => ({
        id: o.id,
        channel: o.channel,
        cashier: o.serverName,
        priority: o.priority,
        status: o.status,
        ageMinutes: Math.max(
          0,
          Math.round((now - new Date(o.createdAt).getTime()) / 60_000),
        ),
      }));

    const highPriority = orders
      .filter(o => activeStatuses.has(o.status) && (o.priority === 'priority' || o.priority === 'vip'))
      .map(o => ({ id: o.id, channel: o.channel, status: o.status }));

    const byChannel: Record<string, number> = {};
    const cashierMap = new Map<string, number>();
    for (const o of orders) {
      if (!activeStatuses.has(o.status)) continue;
      byChannel[o.channel] = (byChannel[o.channel] ?? 0) + 1;
      cashierMap.set(o.serverName, (cashierMap.get(o.serverName) ?? 0) + 1);
    }

    const overview = this.kitchen.overview();
    const metrics = this.overview.metrics();
    const revenueMetric = metrics.find(m => /revenue/i.test(m.label));
    const orderMetric = metrics.find(m => /order/i.test(m.label));
    const avgMetric = metrics.find(m => /avg|ticket|check/i.test(m.label));

    const reportMetrics = this.reports.metrics();
    const products = this.inventory.results();
    const outOfStock = products
      .filter(p => !p.inStock)
      .slice(0, 10)
      .map(p => ({ name: p.name, sku: p.sku, category: p.category }));

    const notifs = this.notifications.notifications();
    const allergies = notifs
      .filter(n => /allerg/i.test(n.title) || /allerg/i.test(n.body))
      .map(n => ({ title: n.title, body: n.body }));
    const critical = notifs
      .filter(n => n.type === 'error' || n.type === 'warning')
      .slice(0, 8)
      .map(n => ({ title: n.title, body: n.body }));

    return {
      generatedAt: new Date().toISOString(),
      orders: {
        total: orders.length,
        active: orders.filter(o => activeStatuses.has(o.status)).length,
        delayed,
        highPriority,
        byChannel,
        byCashier: [...cashierMap.entries()]
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count),
      },
      kitchen: {
        loadPercent: this.kitchen.loadPercent(),
        status: this.kitchen.overallStatus(),
        isOverloaded: this.kitchen.isOverloaded(),
        avgPrepMinutes: overview?.avgPrepTimeMinutes ?? 0,
        queueLength: this.kitchen.queue().length,
        stations: (overview?.stations ?? []).map(s => ({
          id: s.id,
          name: s.name,
          utilizationPercent: s.utilizationPercent,
          currentLoad: s.currentLoad,
          capacity: s.capacity,
          status: s.status,
        })),
      },
      overview: {
        revenueCents: revenueMetric?.numericValue ?? reportMetrics?.totalRevenueCents ?? 0,
        orderCount: orderMetric?.numericValue ?? reportMetrics?.totalCovers ?? 0,
        avgTicketCents: avgMetric?.numericValue ?? reportMetrics?.avgCheckCents ?? 0,
        popularItems: this.overview.popularItems().slice(0, 5).map(i => ({
          name: i.name,
          qtySold: i.qtySold,
        })),
      },
      reports: {
        revenueCents: reportMetrics?.totalRevenueCents ?? 0,
        completedOrders: reportMetrics?.totalCovers ?? 0,
        topStaff: this.reports.topStaff().slice(0, 5).map(s => ({
          name: s.name,
          ordersHandled: s.ordersCount ?? 0,
        })),
      },
      inventory: {
        outOfStock,
        lowStockCount: outOfStock.length,
      },
      notifications: {
        unreadCount: this.notifications.unreadCount(),
        allergies,
        critical,
      },
    };
  }
}
