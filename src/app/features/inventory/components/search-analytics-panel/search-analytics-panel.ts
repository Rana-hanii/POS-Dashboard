import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { LucideAngularModule, TrendingUp, XCircle, Search } from 'lucide-angular';

import { ProductSearchFacade } from '../../facade/product-search.facade';

@Component({
  selector: 'app-search-analytics-panel',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-analytics-panel.html',
  styleUrls: ['./search-analytics-panel.css'],
})
export class SearchAnalyticsPanelComponent {
  protected readonly facade = inject(ProductSearchFacade);

  protected readonly TrendIcon    = TrendingUp;
  protected readonly NoResultIcon = XCircle;
  protected readonly SearchIcon   = Search;

  protected trackQuery(_: number, item: { query: string }): string {
    return item.query;
  }
}
