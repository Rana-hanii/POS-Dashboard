import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexFill,
  ApexTooltip,
  ApexStroke,
  ApexDataLabels,
  ApexGrid,
  ApexYAxis,
} from 'ng-apexcharts';

import { chartPalette } from '../../../../shared/ui/chart/chart-theme';
import { ReportsFacade } from '../../facade/reports.facade';
import { SettingsFacade } from '../../../settings/facade/settings.facade';

@Component({
  selector: 'app-revenue-trend-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './revenue-trend-chart.html',
  styleUrls: ['./revenue-trend-chart.css'],
})
export class RevenueTrendChartComponent {
  protected readonly facade = inject(ReportsFacade);
  private readonly settingsFacade = inject(SettingsFacade);

  private readonly isDark = computed(() => {
    const theme = this.settingsFacade.settings().theme;
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  });

  protected readonly chartConfig = computed<ApexChart>(() => {
    const palette = chartPalette(this.isDark());
    return {
      type: 'area',
      height: 280,
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: true, speed: 400 },
      background: 'transparent',
      foreColor: palette.foreColor,
    };
  });

  protected readonly strokeConfig: ApexStroke = {
    curve: 'smooth',
    width: 2,
  };

  protected readonly fillConfig: ApexFill = {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [0, 90, 100],
    },
  };

  protected readonly dataLabels: ApexDataLabels = { enabled: false };

  protected readonly gridConfig = computed<ApexGrid>(() => ({
    borderColor: chartPalette(this.isDark()).gridBorder,
    xaxis: { lines: { show: false } },
  }));

  protected readonly tooltipConfig: ApexTooltip = {
    y: { formatter: (val: number) => `$${(val / 100).toFixed(2)}` },
  };

  protected readonly series = computed<ApexAxisChartSeries>(() => [{
    name: 'Revenue',
    data: this.facade.activeRevenueData().map(d => d.revenueCents),
  }]);

  protected readonly xaxis = computed<ApexXAxis>(() => {
    const palette = chartPalette(this.isDark());
    return {
      categories: this.facade.activeRevenueData().map(d => d.label),
      labels: {
        style: {
          fontSize: '11px',
          colors: palette.labelColor,
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    };
  });

  protected readonly yaxis = computed<ApexYAxis>(() => ({
    labels: {
      style: { colors: chartPalette(this.isDark()).labelColor },
      formatter: (v: number) => `$${(v / 100).toFixed(0)}`,
    },
  }));

  protected readonly colors = computed(() => {
    const palette = chartPalette(this.isDark());
    return [palette.primary];
  });
}
