import { inject, Injectable } from '@angular/core';
import { IndexedDbService } from './indexed-db.service';

// ── Cache entry shape stored in IDB ───────────────────────────────────────────

interface CacheEntry<T> {
  id: string;       // cache key
  data: T;
  cachedAt: number; // unix ms
  ttlMs: number;
}

// ── TTL constants ──────────────────────────────────────────────────────────────

export const CACHE_TTL = {
  ORDERS:        5 * 60 * 1_000,  // 5 minutes
  PRODUCTS:      5 * 60 * 1_000,  // 5 minutes
  DASHBOARD:     3 * 60 * 1_000,  // 3 minutes
  AI_OPS:        5 * 60 * 1_000,  // 5 minutes
  KITCHEN:       1 * 60 * 1_000,  // 1 minute  — kitchen state changes fast, keep TTL short
  NOTIFICATIONS: 2 * 60 * 1_000,  // 2 minutes
  REPORTS:       5 * 60 * 1_000,  // 5 minutes — same cadence as other analytics data
} as const;

/**
 * TTL-aware read/write wrapper over IndexedDbService.
 *
 * - `get`  returns null when the entry is expired (lazy eviction).
 * - `put`  writes non-blocking (fire-and-forget from callers).
 * - All methods are SSR-safe (IndexedDbService guards isBrowser).
 */
@Injectable({ providedIn: 'root' })
export class CacheService {
  private readonly db = inject(IndexedDbService);

  /**
   * Read a cached entry. Returns `null` when missing or expired.
   */
  async get<T>(store: string, key: string): Promise<T | null> {
    const entry = await this.db.get<CacheEntry<T>>(store, key);
    if (!entry) return null;

    const isExpired = Date.now() > entry.cachedAt + entry.ttlMs;
    if (isExpired) {
      // Lazy eviction — do not block the caller
      this.db.delete(store, key).catch(() => { /* non-fatal */ });
      return null;
    }

    return entry.data;
  }

  /**
   * Write a value to the cache with a TTL.
   */
  async put<T>(store: string, key: string, data: T, ttlMs: number): Promise<void> {
    const entry: CacheEntry<T> = {
      id:       key,
      data,
      cachedAt: Date.now(),
      ttlMs,
    };
    await this.db.put(store, entry);
  }

  /**
   * Remove a single cached entry.
   */
  async invalidate(store: string, key: string): Promise<void> {
    await this.db.delete(store, key);
  }

  /**
   * Remove all entries from a cache store.
   */
  async clear(store: string): Promise<void> {
    await this.db.clear(store);
  }
}
