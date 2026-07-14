import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { LucideAngularModule, RefreshCw, Radio, WifiOff, LayoutGrid, Activity } from 'lucide-angular';

import { KitchenFacade } from '../../facade/kitchen.facade';
import { KitchenStatusBannerComponent } from '../../components/kitchen-status-banner/kitchen-status-banner';
import { KitchenOrderCardComponent } from '../../components/kitchen-order-card/kitchen-order-card';
import { KitchenStationGridComponent } from '../../components/kitchen-station-grid/kitchen-station-grid';
import { KitchenActivityFeedComponent } from '../../components/kitchen-activity-feed/kitchen-activity-feed';
import { KitchenLoadChartComponent } from '../../components/kitchen-load-chart/kitchen-load-chart';

@Component({
  selector: 'app-kitchen-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LucideAngularModule,
    KitchenStatusBannerComponent,
    KitchenOrderCardComponent,
    KitchenStationGridComponent,
    KitchenActivityFeedComponent,
    KitchenLoadChartComponent,
  ],
  templateUrl: './kitchen-page.html',
  styleUrls: ['./kitchen-page.css'],
})
export class KitchenPageComponent implements OnInit, OnDestroy {
  protected readonly facade = inject(KitchenFacade);

  protected readonly RefreshIcon  = RefreshCw;
  protected readonly LiveIcon     = Radio;
  protected readonly OfflineIcon  = WifiOff;
  protected readonly GridIcon     = LayoutGrid;
  protected readonly ActivityIcon = Activity;

  /** Live clock shown in footer */
  protected now = this.formatTime();
  private clockTimer: ReturnType<typeof setInterval> | null = null;

  /** KPI metrics derived from overview signal */
  protected readonly activeTickets = computed(() =>
    this.facade.queue().length,
  );
  protected readonly lateOrders = this.facade.lateOrdersCount;
  protected readonly avgPrepDisplay = computed(() => {
    const mins = this.facade.overview()?.avgPrepTimeMinutes ?? 0;
    const m    = Math.floor(mins);
    const s    = Math.round((mins - m) * 60);
    return `${m}m ${String(s).padStart(2, '0')}s`;
  });

  ngOnInit(): void {
    this.facade.initialize();
    this.clockTimer = setInterval(() => { this.now = this.formatTime(); }, 1_000);
  }

  ngOnDestroy(): void {
    if (this.clockTimer !== null) clearInterval(this.clockTimer);
  }

  protected refresh(): void {
    this.facade.refresh();
  }

  protected trackQueueItem(_: number, item: { orderId: string }): string {
    return item.orderId;
  }

  private formatTime(): string {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  }
}
