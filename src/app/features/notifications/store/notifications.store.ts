import { computed, Injectable, signal } from '@angular/core';

import {
  Notification,
  NotificationFilter,
  NotificationGroups,
  NotificationTypeCounts,
} from '../models/notification.model';
import { startOfLocalDay } from '../utils/notification-date.util';

@Injectable({ providedIn: 'root' })
export class NotificationsStore {

  private readonly _notifications = signal<Notification[]>([]);
  private readonly _filter        = signal<NotificationFilter>('all');
  private readonly _isLoading     = signal(false);
  private readonly _hasError      = signal(false);

  readonly notifications = this._notifications.asReadonly();
  readonly filter        = this._filter.asReadonly();
  readonly isLoading     = this._isLoading.asReadonly();
  readonly hasError      = this._hasError.asReadonly();

  readonly unreadCount = computed(() =>
    this._notifications().filter(n => !n.read && !n.archived).length,
  );

  readonly typeCounts = computed<NotificationTypeCounts>(() => {
    const all = this._notifications().filter(n => !n.archived);
    return {
      error:   all.filter(n => n.type === 'error').length,
      warning: all.filter(n => n.type === 'warning').length,
      success: all.filter(n => n.type === 'success').length,
      info:    all.filter(n => n.type === 'info').length,
    };
  });

  readonly filteredNotifications = computed<Notification[]>(() => {
    const all    = this._notifications().filter(n => !n.archived);
    const filter = this._filter();
    if (filter === 'all') return all;
    return all.filter(n => n.type === filter);
  });

  readonly groups = computed<NotificationGroups>(() => {
    const list = this.filteredNotifications();
    const todayStart = startOfLocalDay().getTime();
    const today: Notification[] = [];
    const earlier: Notification[] = [];

    for (const n of list) {
      if (new Date(n.createdAt).getTime() >= todayStart) {
        today.push(n);
      } else {
        earlier.push(n);
      }
    }

    return {
      today,
      earlier,
      todayUnread: today.filter(n => !n.read).length,
    };
  });

  setNotifications(list: Notification[]): void {
    this._notifications.set(list);
  }

  prependNotification(notif: Notification): void {
    this._notifications.update(prev => [notif, ...prev]);
  }

  markRead(id: string): void {
    this._notifications.update(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n),
    );
  }

  markAllRead(): void {
    this._notifications.update(prev => prev.map(n => ({ ...n, read: true })));
  }

  archive(id: string): void {
    this._notifications.update(prev =>
      prev.map(n => n.id === id ? { ...n, archived: true } : n),
    );
  }

  clearAll(): void {
    this._notifications.set([]);
  }

  setFilter(f: NotificationFilter): void {
    this._filter.set(f);
  }

  setLoading(v: boolean): void { this._isLoading.set(v); }
  setError(v: boolean): void   { this._hasError.set(v); }
}
