import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import { ProductSearchFacade } from '../../facade/product-search.facade';
import { SearchInputComponent } from '../../components/search-input/search-input';
import { ProductResultListComponent } from '../../components/product-result-list/product-result-list';
import { SearchEmptyStateComponent } from '../../components/search-empty-state/search-empty-state';
import { SearchAnalyticsPanelComponent } from '../../components/search-analytics-panel/search-analytics-panel';
import { RecentSearchesComponent } from '../../components/recent-searches/recent-searches';
import { SearchFiltersComponent } from '../../components/search-filters/search-filters';

@Component({
  selector: 'app-inventory-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchInputComponent,
    ProductResultListComponent,
    SearchEmptyStateComponent,
    SearchAnalyticsPanelComponent,
    RecentSearchesComponent,
    SearchFiltersComponent,
  ],
  templateUrl: './inventory-page.html',
  styleUrls: ['./inventory-page.css'],
})
export class InventoryPageComponent implements OnInit {
  protected readonly facade = inject(ProductSearchFacade);

  /** Whether the advanced search panel is expanded */
  protected readonly showAdvanced = signal(false);

  ngOnInit(): void {
    this.facade.initialize();
  }

  protected toggleAdvanced(): void {
    this.showAdvanced.update(v => !v);
  }
}
