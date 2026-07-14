import { computed, inject, Injectable, Signal } from '@angular/core';

import { Category, Product, RecentSearch, SearchAnalytics, SearchFilters } from '../models/product.model';
import { ProductSearchService } from '../services/product-search.service';
import { ProductSearchStore } from '../store/product-search.store';

@Injectable({ providedIn: 'root' })
export class ProductSearchFacade {
  private readonly store   = inject(ProductSearchStore);
  private readonly service = inject(ProductSearchService);

  // ── State signals (read-only projections) ─────────────────────────────────
  readonly query:          Signal<string>           = this.store.query;
  readonly filters:        Signal<SearchFilters>    = this.store.filters;
  readonly results:        Signal<Product[]>        = this.store.results;
  readonly isSearching:    Signal<boolean>          = this.store.isSearching;
  readonly hasError:       Signal<boolean>          = this.store.hasError;
  readonly totalCount:     Signal<number>           = this.store.totalCount;
  readonly hasMore:        Signal<boolean>          = this.store.hasMore;
  readonly categories:     Signal<Category[]>       = this.store.categories;
  readonly recentSearches: Signal<RecentSearch[]>   = this.store.recentSearches;
  readonly suggestions:    Signal<string[]>         = this.store.suggestions;
  readonly hasActiveFilters: Signal<boolean>        = this.store.hasActiveFilters;
  readonly analytics:      Signal<SearchAnalytics>  = this.store.analytics;

  // ── Derived ────────────────────────────────────────────────────────────────
  readonly isEmpty = computed(
    () => !this.store.isSearching() && this.store.results().length === 0,
  );

  readonly showInitialState = computed(
    () => this.store.query() === '' && this.store.filters().categories.length === 0 && !this.store.filters().inStockOnly,
  );

  // ── Commands ───────────────────────────────────────────────────────────────

  initialize(): void {
    // Kick off an initial search to populate results on load
    this.service.search('');
  }

  search(query: string): void {
    this.service.search(query);
  }

  setFilters(filters: SearchFilters): void {
    this.store.setFilters(filters);
    this.service.refresh();
  }

  resetFilters(): void {
    this.store.resetFilters();
    this.service.refresh();
  }

  loadMore(): void {
    this.service.loadMore();
  }

  selectSuggestion(suggestion: string): void {
    this.store.setQuery(suggestion);
    this.service.refresh();
  }

  removeRecentSearch(query: string): void {
    this.store.removeRecentSearch(query);
  }

  clearRecentSearches(): void {
    this.store.clearRecentSearches();
  }

  selectRecentSearch(query: string): void {
    this.store.setQuery(query);
    this.service.refresh();
  }
}
