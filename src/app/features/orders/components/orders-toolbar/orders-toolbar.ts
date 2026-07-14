import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  input,
  output,
  signal,
} from '@angular/core';
import {
  ChevronDown,
  FilterX,
  LucideAngularModule,
  RefreshCw,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-angular';
import { SearchBoxComponent } from '../../../../shared/ui/molecules/search-box/search-box';
import type { OrderChannel, OrderFilters, OrderPriority, SortOption } from '../../models/orders.model';
import { SORT_OPTIONS } from '../../models/orders.model';

interface FilterOption<T extends string | null> {
  readonly label: string;
  readonly value: T;
}

const CHANNEL_OPTIONS: readonly FilterOption<OrderChannel | null>[] = [
  { label: 'All channels', value: null },
  { label: 'Dine-in',      value: 'dine-in'  },
  { label: 'Takeaway',     value: 'takeaway' },
  { label: 'Delivery',     value: 'delivery' },
];

const PRIORITY_OPTIONS: readonly FilterOption<OrderPriority | null>[] = [
  { label: 'All priorities', value: null },
  { label: 'VIP',            value: 'vip'      },
  { label: 'Priority',       value: 'priority' },
  { label: 'Normal',         value: 'normal'   },
];

@Component({
  selector: 'app-orders-toolbar',
  standalone: true,
  imports: [LucideAngularModule, SearchBoxComponent],
  templateUrl: './orders-toolbar.html',
  styleUrl: './orders-toolbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersToolbarComponent {
  // ── Inputs ────────────────────────────────────────────────────────────────

  readonly filters          = input.required<OrderFilters>();
  readonly sort             = input.required<SortOption>();
  readonly cashierList      = input<string[]>([]);
  readonly activeCount      = input(0);
  readonly isConnected      = input(true);
  readonly isLoading        = input(false);
  readonly hasActiveFilters = input(false);

  // ── Outputs ───────────────────────────────────────────────────────────────

  readonly searchChange   = output<string>();
  readonly filterChange   = output<{ key: keyof OrderFilters; value: OrderFilters[keyof OrderFilters] }>();
  readonly sortChange     = output<SortOption>();
  readonly resetFilters   = output<void>();
  readonly refresh        = output<void>();

  // ── Icons ─────────────────────────────────────────────────────────────────

  protected readonly WifiIcon      = Wifi;
  protected readonly WifiOffIcon   = WifiOff;
  protected readonly RefreshIcon   = RefreshCw;
  protected readonly FilterIcon    = SlidersHorizontal;
  protected readonly ResetIcon     = FilterX;
  protected readonly ChevronIcon   = ChevronDown;

  // ── Options ───────────────────────────────────────────────────────────────

  protected readonly channelOptions  = CHANNEL_OPTIONS;
  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly sortOptions     = SORT_OPTIONS;

  // ── Sort dropdown state ───────────────────────────────────────────────────

  protected readonly isSortOpen    = signal(false);
  protected readonly isCashierOpen = signal(false);

  protected readonly currentSortLabel = computed(() =>
    SORT_OPTIONS.find(o => o.value === this.sort())?.label ?? 'Sort',
  );

  protected readonly currentCashierLabel = computed(() =>
    this.filters().cashier ?? 'All staff',
  );

  protected readonly cashierOptions = computed<readonly FilterOption<string | null>[]>(() => [
    { label: 'All staff', value: null },
    ...this.cashierList().map(name => ({ label: name, value: name })),
  ]);

  // ── Document click — close dropdowns on outside click ─────────────────────

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Element;
    if (!target.closest('.tb-dropdown')) {
      this.isSortOpen.set(false);
      this.isCashierOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isSortOpen.set(false);
    this.isCashierOpen.set(false);
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  protected onSearch(value: string): void {
    this.searchChange.emit(value);
  }

  protected setChannel(value: OrderChannel | null): void {
    this.filterChange.emit({ key: 'channel', value });
  }

  protected setPriority(value: OrderPriority | null): void {
    this.filterChange.emit({ key: 'priority', value });
  }

  protected setCashier(value: string | null): void {
    this.filterChange.emit({ key: 'cashier', value });
    this.isCashierOpen.set(false);
  }

  protected setSort(value: SortOption): void {
    this.sortChange.emit(value);
    this.isSortOpen.set(false);
  }

  protected toggleSort(event: MouseEvent): void {
    event.stopPropagation();
    this.isSortOpen.update(v => !v);
    this.isCashierOpen.set(false);
  }

  protected toggleCashier(event: MouseEvent): void {
    event.stopPropagation();
    this.isCashierOpen.update(v => !v);
    this.isSortOpen.set(false);
  }

  protected onRefresh(): void {
    this.refresh.emit();
  }

  protected onResetFilters(): void {
    this.resetFilters.emit();
  }
}
