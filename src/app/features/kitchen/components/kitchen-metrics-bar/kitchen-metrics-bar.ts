import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import {
  LucideAngularModule,
  Gauge,
  ChefHat,
  ShoppingBag,
  Clock,
  TrendingDown,
  Zap,
} from 'lucide-angular';

import { KitchenFacade } from '../../facade/kitchen.facade';

interface KpiTile {
  label: string;
  value: string | number;
  unit?: string;
  icon: typeof Gauge;
  status?: 'normal' | 'warning' | 'critical';
}

@Component({
  selector: 'app-kitchen-metrics-bar',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="metrics-bar" aria-label="Kitchen key performance indicators" role="region">
      @for (tile of tiles(); track tile.label) {
        <div
          class="kpi-tile"
          [class.kpi-tile--warning]="tile.status === 'warning'"
          [class.kpi-tile--critical]="tile.status === 'critical'"
        >
          <span class="kpi-tile__icon">
            <lucide-icon [img]="tile.icon" [size]="20" aria-hidden="true" />
          </span>
          <div class="kpi-tile__body">
            <span
              class="kpi-tile__value"
              aria-live="polite"
              [attr.aria-label]="tile.label + ': ' + tile.value + (tile.unit ?? '')"
            >{{ tile.value }}<span class="kpi-tile__unit">{{ tile.unit }}</span></span>
            <span class="kpi-tile__label">{{ tile.label }}</span>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './kitchen-metrics-bar.css',
})
export class KitchenMetricsBarComponent {
  private readonly facade = inject(KitchenFacade);

  protected readonly tiles = computed((): KpiTile[] => {
    const ov = this.facade.overview();
    if (!ov) return [];
    const status = this.facade.kpiStatuses();
    return [
      {
        label:  'Kitchen Load',
        value:  ov.loadPercent,
        unit:   '%',
        icon:   Gauge,
        status: status.load,
      },
      {
        label:  'Active Chefs',
        value:  ov.activeChefs,
        icon:   ChefHat,
        status: 'normal',
      },
      {
        label:  'Active Orders',
        value:  ov.activeOrders,
        icon:   ShoppingBag,
        status: status.activeOrders,
      },
      {
        label:  'Delayed Orders',
        value:  ov.delayedOrders,
        icon:   TrendingDown,
        status: status.delayedOrders,
      },
      {
        label:  'Avg Prep Time',
        value:  ov.avgPrepTimeMinutes,
        unit:   'min',
        icon:   Clock,
        status: status.avgPrepTime,
      },
      {
        label:  'Efficiency',
        value:  ov.efficiency,
        unit:   '%',
        icon:   Zap,
        status: status.efficiency,
      },
    ];
  });
}
