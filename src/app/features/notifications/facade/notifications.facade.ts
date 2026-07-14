import { inject, Injectable, Signal } from '@angular/core';

import {
  Notification,
  NotificationFilter,
  NotificationGroups,
  NotificationTypeCounts,
} from '../models/notification.model';
import { NotificationsService } from '../services/notifications.service';
import { NotificationsStore } from '../store/notifications.store';

@Injectable({ providedIn: 'root' })
export class NotificationsFacade {
  private readonly store   = inject(NotificationsStore);
  private readonly service = inject(NotificationsService);

  readonly notifications:         Signal<Notification[]> = this.store.notifications;
  readonly filteredNotifications: Signal<Notification[]> = this.store.filteredNotifications;
  readonly groups:                Signal<NotificationGroups> = this.store.groups;
  readonly typeCounts:            Signal<NotificationTypeCounts> = this.store.typeCounts;
  readonly unreadCount:           Signal<number>         = this.store.unreadCount;
  readonly filter:                Signal<NotificationFilter> = this.store.filter;
  readonly isLoading:             Signal<boolean>        = this.store.isLoading;
  readonly hasError:              Signal<boolean>        = this.store.hasError;

  initialize(): void       { this.service.initialize(); }
  setFilter(f: NotificationFilter): void { this.store.setFilter(f); }
  markRead(id: string): void   { this.service.markRead(id); }
  markAllRead(): void           { this.service.markAllRead(); }
  archive(id: string): void     { this.service.archive(id); }
  clearAll(): void              { this.service.clearAll(); }
}
