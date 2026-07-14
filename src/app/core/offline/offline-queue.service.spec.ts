import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { OfflineQueueService } from './offline-queue.service';
import { IndexedDbService } from './indexed-db.service';
import { NetworkStatusService } from './network-status.service';
import { IS_BROWSER } from '../providers/app.tokens';
import type { SerializedRequest } from '../interceptors/offline.interceptor';

// ── In-memory stand-in for IndexedDbService ───────────────────────────────────

class FakeIndexedDbService {
  private readonly stores = new Map<string, Map<string, { id: string }>>();

  private storeFor(name: string): Map<string, { id: string }> {
    if (!this.stores.has(name)) this.stores.set(name, new Map());
    return this.stores.get(name)!;
  }

  async put<T extends { id: string }>(store: string, value: T): Promise<void> {
    this.storeFor(store).set(value.id, value);
  }

  async get<T>(store: string, id: string): Promise<T | undefined> {
    return this.storeFor(store).get(id) as T | undefined;
  }

  async getAll<T>(store: string): Promise<T[]> {
    return [...this.storeFor(store).values()] as T[];
  }

  async delete(store: string, id: string): Promise<void> {
    this.storeFor(store).delete(id);
  }

  async clear(store: string): Promise<void> {
    this.storeFor(store).clear();
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const flush = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 0));

const makeRequest = (overrides: Partial<SerializedRequest> = {}): SerializedRequest => ({
  url: '/api/orders',
  method: 'POST',
  body: { item: 'burger' },
  headers: {},
  queuedAt: new Date().toISOString(),
  ...overrides,
});

describe('OfflineQueueService', () => {
  let service: OfflineQueueService;
  let db: FakeIndexedDbService;
  let isOnline: ReturnType<typeof signal<boolean>>;
  let httpRequest: ReturnType<typeof vi.fn>;

  const setup = async (onlineAtStart = true) => {
    db = new FakeIndexedDbService();
    isOnline = signal(onlineAtStart);
    httpRequest = vi.fn().mockReturnValue(of({}));

    TestBed.configureTestingModule({
      providers: [
        { provide: IS_BROWSER, useValue: true },
        { provide: IndexedDbService, useValue: db },
        { provide: NetworkStatusService, useValue: { isOnline, isOffline: () => !isOnline() } },
        { provide: HttpClient, useValue: { request: httpRequest } },
      ],
    });

    service = TestBed.inject(OfflineQueueService);
    await flush();
  };

  beforeEach(async () => {
    await setup(true);
  });

  // ── Initial state ────────────────────────────────────────────────────────────

  it('should start with queueCount 0', () => {
    expect(service.queueCount()).toBe(0);
  });

  it('should start with isSyncing false', () => {
    expect(service.isSyncing()).toBe(false);
  });

  it('should start with lastSyncedAt null', () => {
    expect(service.lastSyncedAt()).toBeNull();
  });

  it('should start with failedCount 0', () => {
    expect(service.failedCount()).toBe(0);
  });

  // ── enqueue ───────────────────────────────────────────────────────────────────

  it('enqueue should add a request and increment queueCount', async () => {
    service.enqueue(makeRequest());
    await flush();
    expect(service.queueCount()).toBe(1);
    expect((await db.getAll('offline-queue')).length).toBe(1);
  });

  it('enqueue should not add a duplicate request (same url + method + body)', async () => {
    service.enqueue(makeRequest());
    await flush();
    service.enqueue(makeRequest());
    await flush();
    expect(service.queueCount()).toBe(1);
  });

  it('enqueue should add requests with different bodies as separate entries', async () => {
    service.enqueue(makeRequest({ body: { item: 'burger' } }));
    await flush();
    service.enqueue(makeRequest({ body: { item: 'pizza' } }));
    await flush();
    expect(service.queueCount()).toBe(2);
  });

  // ── forceReplay: success path ────────────────────────────────────────────────

  it('forceReplay should call http.request for each queued item', async () => {
    service.enqueue(makeRequest());
    await flush();

    service.forceReplay();
    await flush();

    expect(httpRequest).toHaveBeenCalledTimes(1);
  });

  it('forceReplay should remove items from the queue after a successful replay', async () => {
    service.enqueue(makeRequest());
    await flush();

    service.forceReplay();
    await flush();

    expect(service.queueCount()).toBe(0);
    expect((await db.getAll('offline-queue')).length).toBe(0);
  });

  it('forceReplay should set lastSyncedAt after a run', async () => {
    service.enqueue(makeRequest());
    await flush();

    service.forceReplay();
    await flush();

    expect(service.lastSyncedAt()).not.toBeNull();
  });

  it('forceReplay should leave isSyncing false once complete', async () => {
    service.enqueue(makeRequest());
    await flush();

    service.forceReplay();
    await flush();

    expect(service.isSyncing()).toBe(false);
  });

  // ── forceReplay: failure path ────────────────────────────────────────────────

  it('forceReplay should keep a failing item in the queue with an incremented retry count and stop the batch', async () => {
    httpRequest.mockReturnValue(throwError(() => new Error('Network error')));

    service.enqueue(makeRequest());
    await flush();

    service.forceReplay();
    await flush();

    const remaining = await db.getAll<{ retryCount: number }>('offline-queue');
    expect(remaining.length).toBe(1);
    expect(remaining[0].retryCount).toBe(1);
    expect(service.failedCount()).toBe(0);
  });

  it('forceReplay should move a request to failedRequests after exceeding max retries', async () => {
    httpRequest.mockReturnValue(throwError(() => new Error('Network error')));

    service.enqueue(makeRequest());
    await flush();

    // Retry three times to exceed MAX_RETRIES.
    service.forceReplay();
    await flush();
    service.forceReplay();
    await flush();
    service.forceReplay();
    await flush();

    expect(service.queueCount()).toBe(0);
    expect(service.failedCount()).toBe(1);
    expect((await db.getAll('sync-failed')).length).toBe(1);
  });

  // ── retryFailed ───────────────────────────────────────────────────────────────

  it('retryFailed should move failed requests back into the queue and reset failedCount', async () => {
    httpRequest.mockReturnValue(throwError(() => new Error('Network error')));
    service.enqueue(makeRequest());
    await flush();
    for (let i = 0; i < 3; i++) {
      service.forceReplay();
      await flush();
    }
    expect(service.failedCount()).toBe(1);

    httpRequest.mockReturnValue(of({}));
    await service.retryFailed();
    await flush();

    expect(service.failedCount()).toBe(0);
    expect((await db.getAll('sync-failed')).length).toBe(0);
  });

  it('retryFailed should trigger a replay when online', async () => {
    httpRequest.mockReturnValue(throwError(() => new Error('Network error')));
    service.enqueue(makeRequest());
    await flush();
    for (let i = 0; i < 3; i++) {
      service.forceReplay();
      await flush();
    }

    httpRequest.mockClear();
    httpRequest.mockReturnValue(of({}));
    await service.retryFailed();
    await flush();

    expect(httpRequest).toHaveBeenCalled();
    expect(service.queueCount()).toBe(0);
  });

  // ── clearFailed ───────────────────────────────────────────────────────────────

  it('clearFailed should empty the failed store and reset failedCount', async () => {
    httpRequest.mockReturnValue(throwError(() => new Error('Network error')));
    service.enqueue(makeRequest());
    await flush();
    for (let i = 0; i < 3; i++) {
      service.forceReplay();
      await flush();
    }
    expect(service.failedCount()).toBe(1);

    await service.clearFailed();

    expect(service.failedCount()).toBe(0);
    expect((await db.getAll('sync-failed')).length).toBe(0);
  });

  // ── Offline guard ─────────────────────────────────────────────────────────────

  it('forceReplay should abort mid-batch when connectivity drops', async () => {
    service.enqueue(makeRequest({ url: '/api/orders', body: { item: 'burger' } }));
    await flush();
    service.enqueue(makeRequest({ url: '/api/orders', body: { item: 'pizza' } }));
    await flush();

    isOnline.set(false);
    service.forceReplay();
    await flush();

    expect(httpRequest).not.toHaveBeenCalled();
    expect(service.queueCount()).toBe(2);
  });
});
