import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ProductSearchFacade } from './product-search.facade';
import { ProductSearchStore } from '../store/product-search.store';
import { ProductSearchService } from '../services/product-search.service';

describe('ProductSearchFacade', () => {
  let facade: ProductSearchFacade;
  const service = {
    search: vi.fn(),
    refresh: vi.fn(),
    loadMore: vi.fn(),
    resetFilters: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        ProductSearchStore,
        { provide: ProductSearchService, useValue: service },
      ],
    });
    facade = TestBed.inject(ProductSearchFacade);
  });

  it('should expose empty results initially', () => {
    expect(facade.results()).toEqual([]);
  });

  it('initialize should trigger initial search', () => {
    facade.initialize();
    expect(service.search).toHaveBeenCalledWith('');
  });

  it('search should delegate to ProductSearchService', () => {
    facade.search('burger');
    expect(service.search).toHaveBeenCalledWith('burger');
  });
});
