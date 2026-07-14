import { DestroyRef, inject, Injectable, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from 'rxjs/operators';

import { PAGE_SIZE } from '../models/product.model';
import { SearchParams, ProductRepository } from '../repositories/product.repository';
import { ProductSearchStore } from '../store/product-search.store';

@Injectable({ providedIn: 'root' })
export class ProductSearchService implements OnDestroy {
  private readonly store      = inject(ProductSearchStore);
  private readonly repo       = inject(ProductRepository);
  private readonly destroyRef = inject(DestroyRef);

  // ── Search pipeline ────────────────────────────────────────────────────────
  private readonly _querySubject     = new Subject<string>();
  // ── Analytics pipeline (fire-and-forget, debounced) ───────────────────────
  private readonly _analyticsSubject = new Subject<{ query: string; resultCount: number; durationMs: number }>();

  constructor() {
    this.initSearchPipeline();
    this.initAnalyticsPipeline();
    this.loadCategories();
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  search(query: string): void {
    this._querySubject.next(query);
  }

  loadMore(): void {
    if (!this.store.hasMore() || this.store.isSearching()) return;
    const nextPage = this.store.page() + 1;
    this.store.setPage(nextPage);
    this.executeSearch(this.store.query(), true);
  }

  refresh(): void {
    this.executeSearch(this.store.query(), false);
  }

  ngOnDestroy(): void {
    this._querySubject.complete();
    this._analyticsSubject.complete();
  }

  // ── Pipelines ──────────────────────────────────────────────────────────────

  private initSearchPipeline(): void {
    this._querySubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(q => this.store.setQuery(q)),
        switchMap(q => {
          this.store.setSearching(true);
          return this.performSearch(q, false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  private initAnalyticsPipeline(): void {
    this._analyticsSubject
      .pipe(
        debounceTime(1_500),
        switchMap(({ query, resultCount, durationMs }) => {
          const event = {
            query,
            filters:     this.store.filters(),
            resultCount,
            durationMs,
            timestamp:   new Date().toISOString(),
          };
          return this.repo.trackAnalytics(event).pipe(catchError(() => EMPTY));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  private loadCategories(): void {
    this.repo.getCategories()
      .pipe(
        catchError(() => EMPTY),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(cats => this.store.setCategories(cats));
  }

  private performSearch(q: string, append: boolean) {
    const params: SearchParams = {
      q,
      filters: this.store.filters(),
      page:    this.store.page(),
      limit:   PAGE_SIZE,
    };
    const cacheKey = this.store.cacheKey();
    const cached   = this.store.getCached(cacheKey);

    if (cached && !append) {
      this.store.setSearchResult(cached.result, false);
      return EMPTY;
    }

    const start = performance.now();

    return this.repo.getProducts(params).pipe(
      tap(result => {
        this.store.writeCache(cacheKey, result);
        this.store.setSearchResult(result, append);
        if (q.trim()) {
          this.store.addRecentSearch(q, result.total);
          this.store.updateAnalytics(q, result.total);
          const durationMs = Math.round(performance.now() - start);
          this._analyticsSubject.next({ query: q, resultCount: result.total, durationMs });
        }
      }),
      catchError(() => {
        this.store.setError(true);
        return EMPTY;
      }),
    );
  }

  private executeSearch(q: string, append: boolean): void {
    this.store.setSearching(true);
    this.performSearch(q, append)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
