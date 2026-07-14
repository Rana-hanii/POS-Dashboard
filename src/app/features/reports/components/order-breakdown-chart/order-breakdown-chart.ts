import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexChart, ApexDataLabels, ApexLegend, ApexTooltip } from 'ng-apexcharts';

import { chartPalette } from '../../../../shared/ui/chart/chart-theme';
import { ReportsFacade } from '../../facade/reports.facade';
import { SettingsFacade } from '../../../settings/facade/settings.facade';

@Component({
  selector: 'app-order-breakdown-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-breakdown-chart.html',
  styleUrls: ['./order-breakdown-chart.css'],
})
export class OrderBreakdownChartComponent {
  protected readonly facade = inject(ReportsFacade);
  private readonly settingsFacade = inject(SettingsFacade);

  private readonly isDark = computed(() => {
    const theme = this.settingsFacade.settings().theme;
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  });

  protected readonly chartConfig = computed<ApexChart>(() => ({
    type: 'donut',
    height: 260,
    toolbar: { show: false },
    animations: { enabled: true, speed: 400 },
    background: 'transparent',
    foreColor: chartPalette(this.isDark()).foreColor,
  }));

  protected readonly dataLabels: ApexDataLabels = { enabled: false };

  protected readonly legendConfig = computed<ApexLegend>(() => ({
    position: 'bottom',
    fontSize: '13px',
    labels: { colors: chartPalette(this.isDark()).labelColor },
    markers: { offsetX: -4 } as ApexLegend['markers'],
  }));

  protected readonly tooltipConfig: ApexTooltip = {
    y: { formatter: (val: number) => `${val} orders` },
  };

  protected readonly series = computed(() => {
    const b = this.facade.orderBreakdown();
    return [b.dineIn, b.takeaway, b.delivery];
  });

  protected readonly labels = ['Dine-in', 'Takeaway', 'Delivery'];

  protected readonly colors = computed(() => {
    const palette = chartPalette(this.isDark());
    return [palette.primary, palette.accent, palette.success];
  });
}
