import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { NotificationsFacade } from '../../facade/notifications.facade';
import { NotificationFilter } from '../../models/notification.model';

interface QuickFilterRow {
  readonly label: string;
  readonly value: NotificationFilter;
  readonly tone: 'error' | 'warning' | 'success' | 'info' | 'all';
  readonly countKey?: 'error' | 'warning' | 'success' | 'info';
}

@Component({
  selector: 'app-notification-filter',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-filter.html',
  styleUrls: ['./notification-filter.css'],
})
export class NotificationFilterComponent {
  protected readonly facade = inject(NotificationsFacade);

  protected readonly FILTERS: QuickFilterRow[] = [
    { label: 'All Alerts',       value: 'all',     tone: 'all' },
    { label: 'Critical Alerts',  value: 'error',   tone: 'error',   countKey: 'error' },
    { label: 'Order Warnings',   value: 'warning', tone: 'warning', countKey: 'warning' },
    { label: 'System Success',   value: 'success', tone: 'success', countKey: 'success' },
    { label: 'Information',      value: 'info',    tone: 'info',    countKey: 'info' },
  ];

  protected countFor(row: QuickFilterRow): number | null {
    if (!row.countKey) return null;
    return this.facade.typeCounts()[row.countKey];
  }
}
