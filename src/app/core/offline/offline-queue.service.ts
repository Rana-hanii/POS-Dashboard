import { effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IS_BROWSER } from '../providers/app.tokens';
import { NetworkStatusService } from './network-status.service';
import { IndexedDbService } from './indexed-db.service';
import type { SerializedRequest } from '../interceptors/offline.interceptor';

const QUEUE_STORE  = 'offline-queue';
const FAILED_STORE = 'sync-failed';
const MAX_RETRIES  = 3;

// ── Extended queue item (persisted in IDB) ────────────────────────────────────

export interface QueuedRequest extends SerializedRequest {
  readonly id: string;
  readonly contentHash: string; // dedup key
  retryCount: number;
}

export interface FailedRequest extends QueuedRequest {
  readonly failedAt: string;
  readonly lastError: string;
}

// ── Simple hash for deduplication ─────────────────────────────────────────────

function contentHash(req: SerializedRequest): string {
  return `${req.method}::${req.url}::${JSON.stringify(req.body)}`;
}

@Injectable({ providedIn: 'root' })
export class OfflineQueueService {
  private readonly isBrowser     = inject(IS_BROWSER);
  private readonly http          = inject(HttpClient);
  private readonly networkStatus = inject(NetworkStatusService);
  private readonly db            = inject(IndexedDbService);

  // ── Public signals ─────────────────────────────────────────────────────────
  readonly queueCount    = signal(0);
  readonly isSyncing     = signal(false);
  readonly lastSyncedAt  = signal<string | null>(null);
  readonly failedCount   = signal(0);

  constructor() {
    if (!this.isBrowser) return;

    // Hydrate counts from IDB on startup
    this.hydrate();

    // Replay queue whenever connectivity is restored
    effect(() => {
      if (this.networkStatus.isOnline()) {
        void this.replayQueue();
      }
    });
  }

  // ── Enqueue ────────────────────────────────────────────────────────────────

  enqueue(request: SerializedRequest): void {
    if (!this.isBrowser) return;

    const hash = contentHash(request);
    const id   = `${request.queuedAt}-${Math.random().toString(36).slice(2)}`;

    const item: QueuedRequest = {
      id,
      contentHash: hash,
      retryCount:  0,
      ...request,
    };

    // Deduplication: skip if identical request already in queue
    this.db.getAll<QueuedRequest>(QUEUE_STORE).then(existing => {
      const isDuplicate = existing.some(e => e.contentHash === hash);
      if (isDuplicate) return;

      this.db.put(QUEUE_STORE, item).then(() => {
        this.queueCount.update(n => n + 1);
      });
    });
  }

  // ── Force replay (called by facade) ───────────────────────────────────────

  forceReplay(): void {
    void this.replayQueue();
  }

  // ── Retry failed requests ─────────────────────────────────────────────────

  async retryFailed(): Promise<void> {
    if (!this.isBrowser) return;
    const failed = await this.db.getAll<FailedRequest>(FAILED_STORE);

    for (const item of failed) {
      const recovered: QueuedRequest = {
        ...item,
        retryCount: 0,
      };
      await this.db.put(QUEUE_STORE, recovered);
      await this.db.delete(FAILED_STORE, item.id);
    }

    this.failedCount.set(0);
    this.queueCount.update(n => n + failed.length);

    if (this.networkStatus.isOnline()) {
      void this.replayQueue();
    }
  }

  // ── Clear permanently failed ──────────────────────────────────────────────

  async clearFailed(): Promise<void> {
    if (!this.isBrowser) return;
    await this.db.clear(FAILED_STORE);
    this.failedCount.set(0);
  }

  // ── Internal: replay ──────────────────────────────────────────────────────

  private async replayQueue(): Promise<void> {
    if (this.isSyncing()) return; // prevent double-replay

    const items = await this.db.getAll<QueuedRequest>(QUEUE_STORE);
    if (items.length === 0) return;

    this.isSyncing.set(true);

    // Sort by queuedAt ascending (FIFO)
    const sorted = [...items].sort(
      (a, b) => new Date(a.queuedAt).getTime() - new Date(b.queuedAt).getTime(),
    );

    for (const item of sorted) {
      if (!this.networkStatus.isOnline()) break; // abort if we went offline mid-replay

      try {
        await this.http
          .request(item.method, item.url, { body: item.body })
          .toPromise();

        await this.db.delete(QUEUE_STORE, item.id);
        this.queueCount.update(n => Math.max(0, n - 1));
      } catch (err) {
        item.retryCount += 1;

        if (item.retryCount >= MAX_RETRIES) {
          // Move to permanently-failed store
          const failed: FailedRequest = {
            ...item,
            failedAt:  new Date().toISOString(),
            lastError: err instanceof Error ? err.message : String(err),
          };
          await this.db.put(FAILED_STORE, failed);
          await this.db.delete(QUEUE_STORE, item.id);
          this.queueCount.update(n => Math.max(0, n - 1));
          this.failedCount.update(n => n + 1);
        } else {
          // Update retry count in IDB and continue to next item
          await this.db.put(QUEUE_STORE, item);
          // Stop sequential replay on first failure (retry next reconnect)
          break;
        }
      }
    }

    this.isSyncing.set(false);
    this.lastSyncedAt.set(new Date().toISOString());
  }

  // ── Hydrate signals from IDB on startup ───────────────────────────────────

  private async hydrate(): Promise<void> {
    const [queued, failed] = await Promise.all([
      this.db.getAll<QueuedRequest>(QUEUE_STORE),
      this.db.getAll<FailedRequest>(FAILED_STORE),
    ]);
    this.queueCount.set(queued.length);
    this.failedCount.set(failed.length);
  }
}
