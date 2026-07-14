import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { LucideAngularModule, Clock, X, Trash2 } from 'lucide-angular';

import { ProductSearchFacade } from '../../facade/product-search.facade';

@Component({
  selector: 'app-recent-searches',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recent-searches.html',
  styleUrls: ['./recent-searches.css'],
})
export class RecentSearchesComponent {
  protected readonly facade = inject(ProductSearchFacade);

  protected readonly ClockIcon = Clock;
  protected readonly RemoveIcon = X;
  protected readonly ClearAllIcon = Trash2;

  protected select(query: string): void {
    this.facade.selectRecentSearch(query);
  }

  protected remove(query: string, event: Event): void {
    event.stopPropagation();
    this.facade.removeRecentSearch(query);
  }

  protected clearAll(): void {
    this.facade.clearRecentSearches();
  }

  protected trackSearch(_: number, item: { query: string }): string {
    return item.query;
  }
}
