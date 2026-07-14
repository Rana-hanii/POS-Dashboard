import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { Product } from '../../models/product.model';
import { ProductSearchFacade } from '../../facade/product-search.facade';
import { ProductResultCardComponent } from '../product-result-card/product-result-card';

const GRID_COLUMNS = 4;
const ROW_HEIGHT_PX = 320;

@Component({
  selector: 'app-product-result-list',
  standalone: true,
  imports: [ScrollingModule, ProductResultCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-result-list.html',
  styleUrls: ['./product-result-list.css'],
})
export class ProductResultListComponent {
  readonly products = input.required<Product[]>();

  private readonly facade = inject(ProductSearchFacade);

  protected readonly totalCount  = this.facade.totalCount;
  protected readonly hasMore     = this.facade.hasMore;
  protected readonly isSearching = this.facade.isSearching;
  protected readonly rowHeight   = ROW_HEIGHT_PX;

  /** Chunk products into grid rows for virtual scroll. */
  protected readonly productRows = computed(() => {
    const items = this.products();
    const rows: Product[][] = [];
    for (let i = 0; i < items.length; i += GRID_COLUMNS) {
      rows.push(items.slice(i, i + GRID_COLUMNS));
    }
    return rows;
  });

  protected trackRow(_: number, row: Product[]): string {
    return row.map(p => p.id).join('-') || String(_);
  }

  protected trackProduct(_: number, product: Product): string {
    return product.id;
  }

  protected loadMore(): void {
    if (this.hasMore() && !this.isSearching()) {
      this.facade.loadMore();
    }
  }
}
