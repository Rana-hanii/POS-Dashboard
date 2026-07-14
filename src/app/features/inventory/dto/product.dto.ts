// ── Raw API shapes ─────────────────────────────────────────────────────────────

export interface ProductDto {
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

export interface CategoryDto {
  readonly id: string;
  readonly name: string;
  readonly count: number;
}

export interface SearchResponseDto {
  readonly products: ProductDto[];
  readonly total: number;
  readonly page: number;
  readonly hasMore: boolean;
}
