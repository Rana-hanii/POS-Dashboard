import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

import { Product } from '../../models/product.model';
import { ProductSearchFacade } from '../../facade/product-search.facade';
import { HighlightPipe } from '../../../../shared/ui/pipes/highlight/highlight.pipe';

@Component({
  selector: 'app-product-result-card',
  standalone: true,
  imports: [HighlightPipe, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-result-card.html',
  styleUrls: ['./product-result-card.css'],
})
export class ProductResultCardComponent {
  readonly product = input.required<Product>();

  private readonly facade = inject(ProductSearchFacade);

  protected readonly query = this.facade.query;

  /** Generic food fallback used when imageUrl is missing or fails to load */
  protected readonly fallbackUrl =
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80';

  private readonly useFallback = signal(false);

  protected readonly imageUrl = computed(() => {
    if (this.useFallback()) return this.fallbackUrl;
    return this.product().imageUrl || this.fallbackUrl;
  });

  protected onImageError(): void {
    this.useFallback.set(true);
  }

  protected readonly priceDisplay = computed(() => {
    const cents = this.product().priceCents;
    return `$${(cents / 100).toFixed(2)}`;
  });

  protected readonly trendSign = computed(() => {
    const t = this.product().trendPercent;
    return t > 0 ? `+${t}%` : `${t}%`;
  });

  protected readonly trendClass = computed(() =>
    this.product().trendPercent >= 0 ? 'card__trend--up' : 'card__trend--down',
  );
}
