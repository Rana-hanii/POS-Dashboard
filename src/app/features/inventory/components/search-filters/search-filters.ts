import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LucideAngularModule, X, SlidersHorizontal } from 'lucide-angular';

import { SearchFilters } from '../../models/product.model';
import { ProductSearchFacade } from '../../facade/product-search.facade';

@Component({
  selector: 'app-search-filters',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-filters.html',
  styleUrls: ['./search-filters.css'],
})
export class SearchFiltersComponent {
  protected readonly facade = inject(ProductSearchFacade);

  protected readonly FilterIcon = SlidersHorizontal;
  protected readonly RemoveIcon = X;

  protected readonly panelOpen = signal(false);

  // ── Selected categories (local mirror for checkbox state) ──────────────────
  protected readonly selectedCategories = computed<Set<string>>(
    () => new Set(this.facade.filters().categories),
  );

  protected readonly activeChips = computed(() => {
    const chips: string[] = [];
    if (this.facade.filters().inStockOnly) chips.push('In Stock');
    chips.push(...this.facade.filters().categories);
    return chips;
  });

  protected toggleCategory(cat: string): void {
    const current = new Set(this.facade.filters().categories);
    if (current.has(cat)) {
      current.delete(cat);
    } else {
      current.add(cat);
    }
    this.applyFilters({ ...this.facade.filters(), categories: Array.from(current) });
  }

  protected toggleInStock(): void {
    this.applyFilters({
      ...this.facade.filters(),
      inStockOnly: !this.facade.filters().inStockOnly,
    });
  }

  protected removeChip(chip: string): void {
    if (chip === 'In Stock') {
      this.applyFilters({ ...this.facade.filters(), inStockOnly: false });
    } else {
      const categories = this.facade.filters().categories.filter(c => c !== chip);
      this.applyFilters({ ...this.facade.filters(), categories });
    }
  }

  protected reset(): void {
    this.facade.resetFilters();
    this.panelOpen.set(false);
  }

  protected trackCategory(_: number, cat: { name: string }): string {
    return cat.name;
  }

  private applyFilters(filters: SearchFilters): void {
    this.facade.setFilters(filters);
  }
}
