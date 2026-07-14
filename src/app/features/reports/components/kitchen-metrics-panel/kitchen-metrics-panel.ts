import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexPlotOptions,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
} from 'ng-apexcharts';

import { chartPalette } from '../../../../shared/ui/chart/chart-theme';
import { ReportsFacade } from '../../facade/reports.facade';
import { SettingsFacade } from '../../../settings/facade/settings.facade';

@Component({
  selector: 'app-kitchen-metrics-panel',
  standalone: true,
  imports: [NgApexchartsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './kitchen-metrics-panel.html',
  styleUrls: ['./kitchen-metrics-panel.css'],
})
export class KitchenMetricsPanelComponent {
  protected readonly facade = inject(ReportsFacade);
  private readonly settingsFacade = inject(SettingsFacade);

  private readonly isDark = computed(() => {
    const theme = this.settingsFacade.settings().theme;
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  });

  protected readonly barChart = computed<ApexChart>(() => ({
    type: 'bar',
    height: 200,
    toolbar: { show: false },
    animations: { enabled: true, speed: 400 },
    background: 'transparent',
    foreColor: chartPalette(this.isDark()).foreColor,
  }));

  protected readonly barPlot: ApexPlotOptions = {
    bar: { borderRadius: 4, columnWidth: '60%' },
  };

  protected readonly barGrid = computed<ApexGrid>(() => ({
    borderColor: chartPalette(this.isDark()).gridBorder,
    xaxis: { lines: { show: false } },
  }));

  protected readonly barYaxis = computed<ApexYAxis>(() => ({
    labels: {
      style: { colors: chartPalette(this.isDark()).labelColor },
      formatter: (v: number) => `${v}%`,
    },
  }));

  protected readonly chartColors = computed(() => {
    const palette = chartPalette(this.isDark());
    return [palette.primary];
  });

  protected barXaxis(hours: string[]): ApexXAxis {
    const palette = chartPalette(this.isDark());
    return {
      categories: hours,
      labels: {
        style: {
          fontSize: '10px',
          colors: palette.labelColor,
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    };
  }

  protected busyHoursSeries(utilizations: number[]): ApexAxisChartSeries {
    return [{ name: 'Utilization', data: utilizations }];
  }
}
