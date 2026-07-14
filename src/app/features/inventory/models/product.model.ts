// ── Product catalog types ──────────────────────────────────────────────────────

export interface Product {
  readonly id: string;
  readonly sku: string;
  readonly barcode: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly priceCents: number;
  readonly imageUrl?: string;
  readonly inStock: boolean;
  readonly qtySold: number;
  readonly trendPercent: number;
}

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly count: number;
}

// ── Search types ───────────────────────────────────────────────────────────────

export interface SearchFilters {
  readonly categories: string[];   // multi-select category names
  readonly inStockOnly: boolean;
  readonly priceMin?: number;
  readonly priceMax?: number;
}

export interface SearchResult {
  readonly products: Product[];
  readonly total: number;
  readonly page: number;
  readonly hasMore: boolean;
}

export interface CachedResult {
  readonly result: SearchResult;
  readonly expiresAt: number; // unix ms
}

// ── History / analytics ────────────────────────────────────────────────────────

export interface RecentSearch {
  readonly query: string;
  readonly timestamp: string;
  readonly resultCount: number;
}

export interface SearchAnalyticsEvent {
  readonly query: string;
  readonly filters: SearchFilters;
  readonly resultCount: number;
  readonly durationMs: number;
  readonly timestamp: string;
}

export interface SearchAnalytics {
  readonly totalSearches: number;
  readonly topQueries: Array<{ query: string; count: number }>;
  readonly zeroResultQueries: string[];
  readonly avgResultCount: number;
}

// ── Constants ──────────────────────────────────────────────────────────────────

export const DEFAULT_FILTERS: SearchFilters = {
  categories: [],
  inStockOnly: false,
};

export const EMPTY_ANALYTICS: SearchAnalytics = {
  totalSearches:    0,
  topQueries:       [],
  zeroResultQueries: [],
  avgResultCount:   0,
};

export const CACHE_TTL_MS   = 2 * 60 * 1_000; // 2 minutes
export const PAGE_SIZE      = 20;
export const MAX_RECENT     = 10;
export const LS_RECENT_KEY  = 'psd_recent_searches';
