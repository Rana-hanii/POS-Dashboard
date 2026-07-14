import { Category, Product, SearchResult } from '../models/product.model';
import { CategoryDto, ProductDto, SearchResponseDto } from '../dto/product.dto';

export function adaptProduct(dto: ProductDto): Product {
  return {
    id:           dto.id,
    sku:          dto.sku,
    barcode:      dto.barcode,
    name:         dto.name,
    description:  dto.description,
    category:     dto.category,
    priceCents:   dto.priceCents,
    imageUrl:     dto.imageUrl,
    inStock:      dto.inStock,
    qtySold:      dto.qtySold,
    trendPercent: dto.trendPercent,
  };
}

export function adaptCategory(dto: CategoryDto): Category {
  return {
    id:    dto.id,
    name:  dto.name,
    count: dto.count,
  };
}

export function adaptSearchResponse(dto: SearchResponseDto): SearchResult {
  return {
    products: dto.products.map(adaptProduct),
    total:    dto.total,
    page:     dto.page,
    hasMore:  dto.hasMore,
  };
}
