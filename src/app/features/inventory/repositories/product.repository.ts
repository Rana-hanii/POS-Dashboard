import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

import { adaptCategory, adaptSearchResponse } from '../adapters/product.adapter';
import { CategoryDto, SearchResponseDto } from '../dto/product.dto';
import { Category, SearchAnalyticsEvent, SearchFilters, SearchResult } from '../models/product.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'inventory-cache';

export interface SearchParams {
  readonly q: string;
  readonly filters: SearchFilters;
  readonly page: number;
  readonly limit: number;
}

@Injectable({ providedIn: 'root' })
export class ProductRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  getProducts(params: SearchParams): Observable<SearchResult> {
    const cacheKey = `search::${params.q}::${JSON.stringify(params.filters)}`;

    let httpParams = new HttpParams()
      .set('q', params.q)
      .set('page', String(params.page))
      .set('limit', String(params.limit));

    if (params.filters.inStockOnly) {
      httpParams = httpParams.set('inStockOnly', 'true');
    }

    for (const cat of params.filters.categories) {
      httpParams = httpParams.append('categories', cat);
    }

    if (params.filters.priceMin != null) {
      httpParams = httpParams.set('priceMin', String(params.filters.priceMin));
    }

    if (params.filters.priceMax != null) {
      httpParams = httpParams.set('priceMax', String(params.filters.priceMax));
    }

    return this.http
      .get<SearchResponseDto>('/api/products/search', { params: httpParams })
      .pipe(
        map(adaptSearchResponse),
        tap(result => {
          // Write-behind: persist search results to IDB (non-blocking)
          void this.cache.put(CACHE_STORE, cacheKey, result, CACHE_TTL.PRODUCTS);
        }),
      );
  }

  /** Read cached search results when offline. */
  getCachedProducts(params: SearchParams): Observable<SearchResult | null> {
    const cacheKey = `search::${params.q}::${JSON.stringify(params.filters)}`;
    return from(this.cache.get<SearchResult>(CACHE_STORE, cacheKey));
  }

  getCategories(): Observable<Category[]> {
    return this.http
      .get<CategoryDto[]>('/api/categories')
      .pipe(map(dtos => dtos.map(adaptCategory)));
  }

  trackAnalytics(event: SearchAnalyticsEvent): Observable<void> {
    return this.http.post<void>('/api/search/analytics', event);
  }
}
