import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { ProductRepository, SearchParams } from './product.repository';
import { CacheService } from '../../../core/offline/cache.service';
import { DEFAULT_FILTERS } from '../models/product.model';
import type { CategoryDto, SearchResponseDto } from '../dto/product.dto';

const makeParams = (overrides: Partial<SearchParams> = {}): SearchParams => ({
  q: 'burger',
  filters: DEFAULT_FILTERS,
  page: 1,
  limit: 20,
  ...overrides,
});

describe('ProductRepository', () => {
  let repo: ProductRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(ProductRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getProducts ───────────────────────────────────────────────────────────────

  it('getProducts should GET /api/products/search with q/page/limit params and adapt the response', () => {
    const dto: SearchResponseDto = {
      products: [{
        id: 'p1', sku: 'SKU-1', barcode: '123', name: 'Burger', description: 'desc',
        category: 'Mains', priceCents: 999, inStock: true, qtySold: 10, trendPercent: 5,
      }],
      total: 1, page: 1, hasMore: false,
    };
    let result: unknown;
    repo.getProducts(makeParams()).subscribe(r => (result = r));

    const req = httpMock.expectOne(r =>
      r.url === '/api/products/search' &&
      r.params.get('q') === 'burger' &&
      r.params.get('page') === '1' &&
      r.params.get('limit') === '20',
    );
    expect(req.request.method).toBe('GET');
    req.flush(dto);

    expect(result).toEqual(dto);
  });

  it('getProducts should append inStockOnly/categories/price params when filters are set', () => {
    repo.getProducts(makeParams({
      filters: { categories: ['Mains', 'Drinks'], inStockOnly: true, priceMin: 100, priceMax: 2000 },
    })).subscribe();

    const req = httpMock.expectOne(r => r.url === '/api/products/search');
    expect(req.request.params.get('inStockOnly')).toBe('true');
    expect(req.request.params.getAll('categories')).toEqual(['Mains', 'Drinks']);
    expect(req.request.params.get('priceMin')).toBe('100');
    expect(req.request.params.get('priceMax')).toBe('2000');
    req.flush({ products: [], total: 0, page: 1, hasMore: false });
  });

  it('getProducts should write the search result to cache on success', () => {
    repo.getProducts(makeParams()).subscribe();

    httpMock.expectOne(r => r.url === '/api/products/search')
      .flush({ products: [], total: 0, page: 1, hasMore: false });

    expect(cacheSpy.put).toHaveBeenCalledWith(
      'inventory-cache',
      expect.stringContaining('search::burger'),
      expect.any(Object),
      expect.any(Number),
    );
  });

  // ── getCachedProducts ─────────────────────────────────────────────────────────

  it('getCachedProducts should read from inventory-cache using the same cache key as getProducts', async () => {
    repo.getCachedProducts(makeParams()).subscribe();
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith(
      'inventory-cache',
      expect.stringContaining('search::burger'),
    );
  });

  // ── getCategories ─────────────────────────────────────────────────────────────

  it('getCategories should GET /api/categories and adapt each category', () => {
    const dtos: CategoryDto[] = [{ id: 'c1', name: 'Mains', count: 10 }];
    let result: unknown;
    repo.getCategories().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/categories');
    expect(req.request.method).toBe('GET');
    req.flush(dtos);

    expect(result).toEqual([{ id: 'c1', name: 'Mains', count: 10 }]);
  });

  // ── trackAnalytics ────────────────────────────────────────────────────────────

  it('trackAnalytics should POST /api/search/analytics with the event body', () => {
    const event = { query: 'burger', filters: DEFAULT_FILTERS, resultCount: 5, durationMs: 120, timestamp: '2026-01-01T00:00:00.000Z' };
    repo.trackAnalytics(event).subscribe();

    const req = httpMock.expectOne('/api/search/analytics');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(event);
    req.flush(null);
  });
});
