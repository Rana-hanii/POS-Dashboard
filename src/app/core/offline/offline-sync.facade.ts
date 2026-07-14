import { inject, Injectable, Signal } from '@angular/core';

import { OfflineQueueService } from './offline-queue.service';
import { SyncStatus, SyncStore } from './sync.store';

/**
 * Public surface for all offline/sync state and commands.
 * Components inject this — never the store or queue service directly.
 */
@Injectable({ providedIn: 'root' })
export class OfflineSyncFacade {
  private readonly store = inject(SyncStore);
  private readonly queue = inject(OfflineQueueService);

  // ── Read signals ───────────────────────────────────────────────────────────
  readonly isOnline:          Signal<boolean>       = this.store.isOnline;
  readonly isOffline:         Signal<boolean>       = this.store.isOffline;
  readonly queueCount:        Signal<number>        = this.store.queueCount;
  readonly isSyncing:         Signal<boolean>       = this.store.isSyncing;
  readonly lastSyncedAt:      Signal<string | null> = this.store.lastSyncedAt;
  readonly failedCount:       Signal<number>        = this.store.failedCount;
  readonly syncStatus:        Signal<SyncStatus>    = this.store.syncStatus;
  readonly hasPendingChanges: Signal<boolean>       = this.store.hasPendingChanges;
  readonly showBanner:        Signal<boolean>       = this.store.showBanner;

  // ── Commands ───────────────────────────────────────────────────────────────

  /** Move all permanently-failed requests back to the queue and retry. */
  retryFailed(): void {
    void this.queue.retryFailed();
  }

  /** Discard all permanently-failed requests. */
  clearFailed(): void {
    void this.queue.clearFailed();
  }

  /** Immediately attempt to replay the pending queue (if online). */
  forceSync(): void {
    this.queue.forceReplay();
  }
}
