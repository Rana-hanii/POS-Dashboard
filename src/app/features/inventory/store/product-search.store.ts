import { computed, Injectable, signal } from '@angular/core';

import {
  CACHE_TTL_MS,
  CachedResult,
  Category,
  DEFAULT_FILTERS,
  EMPTY_ANALYTICS,
  LS_RECENT_KEY,
  MAX_RECENT,
  Product,
  RecentSearch,
  SearchAnalytics,
  SearchFilters,
  SearchResult,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductSearchStore {

  // ── Private state ──────────────────────────────────────────────────────────
  private readonly _query       = signal('');
  private readonly _filters     = signal<SearchFilters>(DEFAULT_FILTERS);
  private readonly _results     = signal<Product[]>([]);
  private readonly _isSearching = signal(false);
  private readonly _hasError    = signal(false);
  private readonly _totalCount  = signal(0);
  private readonly _page        = signal(1);
  private readonly _hasMore     = signal(false);
  private readonly _categories  = signal<Category[]>([]);
  private readonly _analytics   = signal<SearchAnalytics>(EMPTY_ANALYTICS);

  private readonly _recentSearches = signal<RecentSearch[]>(this.loadRecent());
  private readonly _cache          = signal<ReadonlyMap<string, CachedResult>>(new Map());

  // ── Public read signals ────────────────────────────────────────────────────
  readonly query       = this._query.asReadonly();
  readonly filters     = this._filters.asReadonly();
  readonly results     = this._results.asReadonly();
  readonly isSearching = this._isSearching.asReadonly();
  readonly hasError    = this._hasError.asReadonly();
  readonly totalCount  = this._totalCount.asReadonly();
  readonly page        = this._page.asReadonly();
  readonly hasMore     = this._hasMore.asReadonly();
  readonly categories  = this._categories.asReadonly();
  readonly analytics   = this._analytics.asReadonly();
  readonly recentSearches = this._recentSearches.asReadonly();

  // ── Computed ───────────────────────────────────────────────────────────────
  readonly cacheKey = computed(
    () => `${this._query()}::${JSON.stringify(this._filters())}::${this._page()}`,
  );

  readonly hasActiveFilters = computed(
    () =>
      this._filters().categories.length > 0 ||
      this._filters().inStockOnly ||
      this._query() !== '',
  );

  readonly suggestions = computed<string[]>(() => {
    const q = this._query().toLowerCase();
    if (!q) return [];

    const fromHistory = this._recentSearches()
      .filter(r => r.query.toLowerCase().startsWith(q) && r.query !== this._query())
      .slice(0, 3)
      .map(r => r.query);

    const fromResults = this._results()
      .filter(p => p.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map(p => p.name);

    return [...fromHistory, ...fromResults]
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 6);
  });

  // ── Mutators ───────────────────────────────────────────────────────────────

  setQuery(q: string): void {
    this._query.set(q);
    this._page.set(1);
  }

  setFilters(filters: SearchFilters): void {
    this._filters.set(filters);
    this._page.set(1);
  }

  resetFilters(): void {
    this._filters.set(DEFAULT_FILTERS);
    this._page.set(1);
  }

  setPage(page: number): void {
    this._page.set(page);
  }

  setSearching(v: boolean): void {
    this._isSearching.set(v);
    if (v) this._hasError.set(false);
  }

  setError(v: boolean): void {
    this._hasError.set(v);
    this._isSearching.set(false);
  }

  setSearchResult(result: SearchResult, append = false): void {
    this._results.update(prev => append ? [...prev, ...result.products] : result.products);
    this._totalCount.set(result.total);
    this._hasMore.set(result.hasMore);
    this._isSearching.set(false);
    this._hasError.set(false);
  }

  setCategories(cats: Category[]): void {
    this._categories.set(cats);
  }

  // ── Cache ──────────────────────────────────────────────────────────────────

  getCached(key: string): CachedResult | null {
    const entry = this._cache().get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this._cache.update(m => {
        const next = new Map(m);
        next.delete(key);
        return next;
      });
      return null;
    }
    return entry;
  }

  writeCache(key: string, result: SearchResult): void {
    this._cache.update(m => {
      const next = new Map(m);
      next.set(key, { result, expiresAt: Date.now() + CACHE_TTL_MS });
      return next;
    });
  }

  // ── Recent searches (localStorage-backed) ─────────────────────────────────

  addRecentSearch(query: string, resultCount: number): void {
    if (!query.trim()) return;
    const entry: RecentSearch = {
      query,
      timestamp:   new Date().toISOString(),
      resultCount,
    };
    this._recentSearches.update(prev => {
      const filtered = prev.filter(r => r.query !== query);
      const next     = [entry, ...filtered].slice(0, MAX_RECENT);
      this.persistRecent(next);
      return next;
    });
  }

  removeRecentSearch(query: string): void {
    this._recentSearches.update(prev => {
      const next = prev.filter(r => r.query !== query);
      this.persistRecent(next);
      return next;
    });
  }

  clearRecentSearches(): void {
    this._recentSearches.set([]);
    try { localStorage.removeItem(LS_RECENT_KEY); } catch { /* ssr */ }
  }

  // ── Analytics ──────────────────────────────────────────────────────────────

  updateAnalytics(query: string, resultCount: number): void {
    this._analytics.update(prev => {
      const topMap = new Map(prev.topQueries.map(q => [q.query, q.count]));
      topMap.set(query, (topMap.get(query) ?? 0) + 1);

      const topQueries = Array.from(topMap.entries())
        .map(([q, count]) => ({ query: q, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      const zeroResultQueries = resultCount === 0 && query.trim()
        ? [...new Set([...prev.zeroResultQueries, query])].slice(-20)
        : prev.zeroResultQueries;

      const total    = prev.totalSearches + 1;
      const avgCount = Math.round(
        (prev.avgResultCount * prev.totalSearches + resultCount) / total,
      );

      return {
        totalSearches:    total,
        topQueries,
        zeroResultQueries,
        avgResultCount:   avgCount,
      };
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private loadRecent(): RecentSearch[] {
    try {
      const raw = localStorage.getItem(LS_RECENT_KEY);
      return raw ? (JSON.parse(raw) as RecentSearch[]) : [];
    } catch {
      return [];
    }
  }

  private persistRecent(searches: RecentSearch[]): void {
    try {
      localStorage.setItem(LS_RECENT_KEY, JSON.stringify(searches));
    } catch { /* ssr / quota */ }
  }
}
