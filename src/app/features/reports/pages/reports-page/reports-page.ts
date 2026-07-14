import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { LucideAngularModule, RefreshCw, Download } from 'lucide-angular';

import { ReportsFacade } from '../../facade/reports.facade';
import { ReportsKpiStripComponent } from '../../components/reports-kpi-strip/reports-kpi-strip';
import { RevenueTrendChartComponent } from '../../components/revenue-trend-chart/revenue-trend-chart';
import { OrderBreakdownChartComponent } from '../../components/order-breakdown-chart/order-breakdown-chart';
import { StaffPerformanceTableComponent } from '../../components/staff-performance-table/staff-performance-table';
import { KitchenMetricsPanelComponent } from '../../components/kitchen-metrics-panel/kitchen-metrics-panel';
import { ReportPeriod, ReportsTab } from '../../models/reports.model';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [
    LucideAngularModule,
    ReportsKpiStripComponent,
    RevenueTrendChartComponent,
    OrderBreakdownChartComponent,
    StaffPerformanceTableComponent,
    KitchenMetricsPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports-page.html',
  styleUrls: ['./reports-page.css'],
})
export class ReportsPageComponent implements OnInit {
  protected readonly facade = inject(ReportsFacade);

  protected readonly RefreshIcon  = RefreshCw;
  protected readonly DownloadIcon = Download;

  protected readonly PERIODS: { label: string; value: ReportPeriod }[] = [
    { label: 'Today',   value: 'today' },
    { label: '7 Days',  value: '7days' },
    { label: '30 Days', value: '30days' },
  ];

  protected readonly TABS: { label: string; value: ReportsTab }[] = [
    { label: 'Overview', value: 'overview' },
    { label: 'Staff',    value: 'staff' },
    { label: 'Kitchen',  value: 'kitchen' },
  ];

  ngOnInit(): void {
    this.facade.initialize();
  }
}
