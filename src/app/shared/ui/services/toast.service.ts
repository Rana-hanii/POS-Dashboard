import { Injectable, signal } from '@angular/core';
import { NotificationType } from '../../../features/notifications/models/notification.model';

export interface Toast {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly type: NotificationType;
}

const MAX_TOASTS = 5;
let _counter = 0;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _queue = signal<Toast[]>([]);
  readonly queue = this._queue.asReadonly();

  show(title: string, body: string, type: NotificationType = 'info'): void {
    const id = `toast-${++_counter}`;
    this._queue.update(prev => {
      const next = [...prev, { id, title, body, type }];
      return next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next;
    });

    setTimeout(() => this.dismiss(id), 4_000);
  }

  dismiss(id: string): void {
    this._queue.update(prev => prev.filter(t => t.id !== id));
  }
}
