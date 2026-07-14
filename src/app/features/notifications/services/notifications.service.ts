import { DestroyRef, inject, Injectable, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';

import { NotificationsRepository } from '../repositories/notifications.repository';
import { NotificationsStore } from '../store/notifications.store';
import { adaptNotification } from '../adapters/notification.adapter';
import { FakeWebSocketService } from '../../../core/mock/fake-websocket.service';
import type { NotificationNewEvent } from '../../../core/mock/fake-websocket.service';

@Injectable({ providedIn: 'root' })
export class NotificationsService implements OnDestroy {
  private readonly repo       = inject(NotificationsRepository);
  private readonly store      = inject(NotificationsStore);
  private readonly ws         = inject(FakeWebSocketService);
  private readonly destroyRef = inject(DestroyRef);

  private toastService: { show: (title: string, body: string, type: string) => void } | null = null;

  initialize(): void {
    this.load();
    this.listenToWs();
  }

  /** Called by ToastService after it bootstraps to avoid circular DI */
  registerToast(svc: { show: (title: string, body: string, type: string) => void }): void {
    this.toastService = svc;
  }

  private load(): void {
    this.store.setLoading(true);
    this.store.setError(false);

    this.repo.getAll().pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next:  list => { this.store.setNotifications(list); this.store.setLoading(false); },
      error: ()   => this.fallbackToCachedNotifications(),
    });
  }

  /** Offline/error fallback: serve the last cached notifications list, if any. */
  private fallbackToCachedNotifications(): void {
    this.repo.getCachedAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(cached => {
        if (cached && cached.length > 0) {
          this.store.setNotifications(cached);
        } else {
          this.store.setError(true);
        }
        this.store.setLoading(false);
      });
  }

  private listenToWs(): void {
    this.ws.events$.pipe(
      filter((e): e is NotificationNewEvent => e.type === 'notification.new'),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(event => {
      const notif = adaptNotification({
        id:        event.notification.id,
        title:     event.notification.title,
        body:      event.notification.body,
        type:      event.notification.type,
        createdAt: event.timestamp,
        read:      false,
      });
      this.store.prependNotification(notif);
      this.toastService?.show(notif.title, notif.body, notif.type);
    });
  }

  markRead(id: string): void {
    this.store.markRead(id);
    this.repo.markRead(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  markAllRead(): void {
    this.store.markAllRead();
    this.repo.markAllRead().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  archive(id: string): void {
    this.store.archive(id);
    this.repo.archive(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  clearAll(): void {
    this.store.clearAll();
    this.repo.clearAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  ngOnDestroy(): void { /* handled by takeUntilDestroyed */ }
}
