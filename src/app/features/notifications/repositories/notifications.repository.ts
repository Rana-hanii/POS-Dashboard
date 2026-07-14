import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';

import { adaptNotification, adaptNotifications } from '../adapters/notification.adapter';
import { NotificationDto } from '../dto/notification.dto';
import { Notification } from '../models/notification.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'notifications-cache';
const CACHE_KEY   = 'notifications-list';

@Injectable({ providedIn: 'root' })
export class NotificationsRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getAll(): Observable<Notification[]> {
    return this.http.get<NotificationDto[]>('/api/notifications').pipe(
      map(adaptNotifications),
      tap(list => void this.cache.put(CACHE_STORE, CACHE_KEY, list, CACHE_TTL.NOTIFICATIONS)),
    );
  }

  /** Read notifications from IDB cache (used when offline/request fails). */
  getCachedAll(): Observable<Notification[] | null> {
    return from(this.cache.get<Notification[]>(CACHE_STORE, CACHE_KEY));
  }

  markRead(id: string): Observable<Notification> {
    return this.http.patch<NotificationDto>(`/api/notifications/${id}/read`, {}).pipe(
      map(adaptNotification),
    );
  }

  markAllRead(): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>('/api/notifications/read-all', {});
  }

  archive(id: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`/api/notifications/${id}/archive`, {});
  }

  clearAll(): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>('/api/notifications/all');
  }
}
