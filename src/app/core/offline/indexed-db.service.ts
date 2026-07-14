import { inject, Injectable } from '@angular/core';
import { IS_BROWSER } from '../providers/app.tokens';

const DB_NAME    = 'sahm-pos-db';
const DB_VERSION = 3; // bumped: added ai-ops-cache

const STORES: ReadonlyArray<string> = [
  'offline-queue',
  'orders-cache',
  'inventory-cache',
  'sync-failed',
  'dashboard-cache',
  'ai-ops-cache',
];

/**
 * Typed, promise-based wrapper around the browser IndexedDB API.
 * All methods no-op gracefully in SSR (returns empty/void).
 */
@Injectable({ providedIn: 'root' })
export class IndexedDbService {
  private readonly isBrowser = inject(IS_BROWSER);
  private db: IDBDatabase | null = null;

  async open(): Promise<void> {
    if (!this.isBrowser || this.db) return;

    this.db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const database = (event.target as IDBOpenDBRequest).result;
        for (const store of STORES) {
          if (!database.objectStoreNames.contains(store)) {
            database.createObjectStore(store, { keyPath: 'id' });
          }
        }
      };

      request.onsuccess  = () => resolve(request.result);
      request.onerror    = () => reject(request.error);
    });
  }

  async put<T extends { id: string }>(store: string, value: T): Promise<void> {
    if (!this.isBrowser) return;
    await this.open();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(store, 'readwrite');
      const req = tx.objectStore(store).put(value);
      req.onsuccess = () => resolve();
      req.onerror   = () => reject(req.error);
    });
  }

  async get<T>(store: string, id: string): Promise<T | undefined> {
    if (!this.isBrowser) return undefined;
    await this.open();
    if (!this.db) return undefined;

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(id);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror   = () => reject(req.error);
    });
  }

  async getAll<T>(store: string): Promise<T[]> {
    if (!this.isBrowser) return [];
    await this.open();
    if (!this.db) return [];

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result as T[]);
      req.onerror   = () => reject(req.error);
    });
  }

  async delete(store: string, id: string): Promise<void> {
    if (!this.isBrowser) return;
    await this.open();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(store, 'readwrite');
      const req = tx.objectStore(store).delete(id);
      req.onsuccess = () => resolve();
      req.onerror   = () => reject(req.error);
    });
  }

  async clear(store: string): Promise<void> {
    if (!this.isBrowser) return;
    await this.open();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(store, 'readwrite');
      const req = tx.objectStore(store).clear();
      req.onsuccess = () => resolve();
      req.onerror   = () => reject(req.error);
    });
  }
}
