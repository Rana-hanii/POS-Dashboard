import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  input,
  output,
  signal,
} from '@angular/core';
import { BadgeComponent, BadgeVariant } from '../../../../shared/ui/atoms/badge/badge';
import { SkeletonComponent } from '../../../../shared/ui/atoms/skeleton/skeleton';
import type { PopularItem, PopularItemsPeriod } from '../../models/overview.model';
import { trendDirectionFromPercent, TREND_DIRECTION_VARIANT } from '../../models/overview.model';

export interface PeriodOption {
  readonly value: PopularItemsPeriod;
  readonly label: string;
}

@Component({
  selector: 'app-popular-items',
  templateUrl: './popular-items.html',
  styleUrl: './popular-items.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BadgeComponent, SkeletonComponent, NgOptimizedImage],
  host: { class: 'popular-items-host' },
})
export class PopularItemsComponent {
  readonly items        = input<PopularItem[]>([]);
  readonly loading      = input<boolean>(false);
  readonly activePeriod = input<PopularItemsPeriod>('today');

  readonly periodChange = output<PopularItemsPeriod>();

  protected readonly skeletonRows: readonly number[] = [1, 2, 3, 4, 5];

  protected readonly periodOptions: PeriodOption[] = [
    { value: 'today', label: 'Today'      },
    { value: 'week',  label: 'This Week'  },
    { value: 'month', label: 'This Month' },
  ];

  /** Controls the custom dropdown panel visibility. */
  protected readonly isDropdownOpen = signal(false);

  /** Label for the currently active period — shown in the trigger button. */
  protected readonly activePeriodLabel = computed(() => {
    const active = this.activePeriod();
    return this.periodOptions.find(o => o.value === active)?.label ?? 'Today';
  });

  /** Close the dropdown when the user clicks anywhere outside the host. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.period-dropdown')) {
      this.isDropdownOpen.set(false);
    }
  }

  /** Close on Escape key. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isDropdownOpen.set(false);
  }

  protected toggleDropdown(): void {
    if (!this.loading()) {
      this.isDropdownOpen.update(v => !v);
    }
  }

  protected selectPeriod(value: PopularItemsPeriod): void {
    this.isDropdownOpen.set(false);
    if (value !== this.activePeriod()) {
      this.periodChange.emit(value);
    }
  }

  /** Keyboard navigation inside the dropdown panel. */
  protected onOptionKeydown(event: KeyboardEvent, value: PopularItemsPeriod): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectPeriod(value);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = event.currentTarget as HTMLElement;
      (next.nextElementSibling as HTMLElement | null)?.focus();
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = event.currentTarget as HTMLElement;
      (prev.previousElementSibling as HTMLElement | null)?.focus();
    }
  }

  protected formatRevenue(cents: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(cents / 100);
  }

  protected trendLabel(percent: number): string {
    return `${percent > 0 ? '+' : ''}${percent}%`;
  }

  protected trendVariant(percent: number): BadgeVariant {
    return TREND_DIRECTION_VARIANT[trendDirectionFromPercent(percent)];
  }
}
