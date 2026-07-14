import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { IS_BROWSER } from '../providers/app.tokens';

@Injectable({ providedIn: 'root' })
export class NetworkStatusService {
  private readonly isBrowser = inject(IS_BROWSER);

  private readonly _isOnline = signal(true);

  /** Reactive signal — true when the browser has network connectivity. */
  readonly isOnline = this._isOnline.asReadonly();

  /** Inverse convenience signal. */
  readonly isOffline = computed(() => !this._isOnline());

  constructor() {
    if (!this.isBrowser) return;

    this._isOnline.set(navigator.onLine);

    window.addEventListener('online',  () => this._isOnline.set(true));
    window.addEventListener('offline', () => this._isOnline.set(false));

    // Periodic ping to detect silent disconnects (captive portals, etc.)
    effect(() => {
      if (!this.isBrowser) return;
      const interval = setInterval(() => this.ping(), 30_000);
      return () => clearInterval(interval);
    });
  }

  private async ping(): Promise<void> {
    try {
      const response = await fetch('/api/health', { method: 'HEAD', cache: 'no-store' });
      this._isOnline.set(response.ok);
    } catch {
      this._isOnline.set(false);
    }
  }
}
