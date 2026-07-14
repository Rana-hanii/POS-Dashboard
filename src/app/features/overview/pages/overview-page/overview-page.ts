import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { LucideAngularModule, AlertCircle, RefreshCw } from 'lucide-angular';
import { OverviewFacade } from '../../facade/overview.facade';
import { KpiCardComponent } from '../../components/kpi-card/kpi-card';
import { RevenueChartComponent } from '../../components/revenue-chart/revenue-chart';
import { StaffPerformanceComponent } from '../../components/staff-performance/staff-performance';
import { PopularItemsComponent } from '../../components/popular-items/popular-items';
import { SkeletonComponent } from '../../../../shared/ui/atoms/skeleton/skeleton';
import type { ChartPeriod, PopularItemsPeriod } from '../../models/overview.model';

@Component({
  selector: 'app-overview-page',
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LucideAngularModule,
    KpiCardComponent,
    RevenueChartComponent,
    StaffPerformanceComponent,
    PopularItemsComponent,
    SkeletonComponent,
  ],
})
export class OverviewPageComponent implements OnInit {
  protected readonly facade = inject(OverviewFacade);
  protected readonly icons  = { AlertCircle, RefreshCw };

  /** Formatted today's date — e.g. "Oct 24" */
  protected readonly todayLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  /** KPI skeleton placeholders — 4 cards */
  protected readonly kpiSkeletons = [0, 1, 2, 3] as const;

  ngOnInit(): void {
    this.facade.loadDashboard();
  }

  protected onChartPeriodChange(period: ChartPeriod): void {
    this.facade.setChartPeriod(period);
  }

  protected onPopularItemsPeriodChange(period: PopularItemsPeriod): void {
    this.facade.setPopularItemsPeriod(period);
  }

  protected retry(): void {
    this.facade.loadDashboard();
  }
}
