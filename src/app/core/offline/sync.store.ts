import { computed, inject, Injectable } from '@angular/core';

import { NetworkStatusService } from './network-status.service';
import { OfflineQueueService } from './offline-queue.service';

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

/**
 * Aggregates all offline/sync signals into one reactive store.
 * Components and facades read from here — never from the underlying services directly.
 */
@Injectable({ providedIn: 'root' })
export class SyncStore {
  private readonly networkStatus = inject(NetworkStatusService);
  private readonly queue         = inject(OfflineQueueService);

  // ── Pass-through signals ───────────────────────────────────────────────────
  readonly isOnline      = this.networkStatus.isOnline;
  readonly isOffline     = this.networkStatus.isOffline;
  readonly queueCount    = this.queue.queueCount;
  readonly isSyncing     = this.queue.isSyncing;
  readonly lastSyncedAt  = this.queue.lastSyncedAt;
  readonly failedCount   = this.queue.failedCount;

  // ── Derived sync status ────────────────────────────────────────────────────
  readonly syncStatus = computed<SyncStatus>(() => {
    if (this.queue.isSyncing())                         return 'syncing';
    if (this.queue.failedCount() > 0)                   return 'error';
    if (!this.networkStatus.isOnline())                 return 'idle';
    if (this.queue.lastSyncedAt() && this.queue.queueCount() === 0) return 'success';
    return 'idle';
  });

  // ── Convenience ───────────────────────────────────────────────────────────
  readonly hasPendingChanges = computed(
    () => this.queue.queueCount() > 0 || this.queue.isSyncing(),
  );

  readonly showBanner = computed(
    () =>
      !this.networkStatus.isOnline() ||
      this.queue.isSyncing()         ||
      this.queue.failedCount() > 0   ||
      this.syncStatus() === 'success',
  );
}
