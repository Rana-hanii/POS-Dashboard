import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { LucideAngularModule, Search, PackageSearch, AlertCircle } from 'lucide-angular';

import { ProductSearchFacade } from '../../facade/product-search.facade';

@Component({
  selector: 'app-search-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-empty-state.html',
  styleUrls: ['./search-empty-state.css'],
})
export class SearchEmptyStateComponent {
  protected readonly facade = inject(ProductSearchFacade);

  protected readonly SearchIcon   = Search;
  protected readonly NoResultIcon = PackageSearch;
  protected readonly ErrorIcon    = AlertCircle;

  protected reset(): void {
    this.facade.resetFilters();
  }
}
