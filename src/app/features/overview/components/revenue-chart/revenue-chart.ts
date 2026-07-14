import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  ViewChild,
} from '@angular/core';
import type ApexCharts from 'apexcharts';
import { IS_BROWSER } from '../../../../core/providers/app.tokens';
import { CHART_THEME } from '../../../../shared/ui/chart/chart-theme';
import type { ChartPeriod } from '../../models/overview.model';
import { SkeletonComponent } from '../../../../shared/ui/atoms/skeleton/skeleton';

// Inline type — avoids importing the full ApexCharts lib at compile time.
type ApexAxisChartSeries = { name: string; data: number[] }[];

@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.html',
  styleUrl: './revenue-chart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonComponent],
})
export class RevenueChartComponent implements AfterViewInit, OnDestroy {
  readonly series     = input<ApexAxisChartSeries>([]);
  readonly categories = input<string[]>([]);
  readonly period     = input<ChartPeriod>('hourly');
  readonly loading    = input<boolean>(false);

  readonly periodChange = output<ChartPeriod>();

  /**
   * The chart host div is ALWAYS in the DOM (never inside @if).
   * We show/hide it with a CSS class so ViewChild is always resolvable.
   */
  @ViewChild('chartEl') chartElRef!: ElementRef<HTMLDivElement>;

  private readonly isBrowser = inject(IS_BROWSER);
  private chart: ApexCharts | null = null;

  constructor() {
    /**
     * React to data changes AFTER the chart is already initialized.
     * When loading flips to false AND data is ready, push an update.
     * Also handles Hourly ↔ Daily toggles.
     */
    effect(() => {
      const isLoading = this.loading();
      const s = this.series();
      const c = this.categories();

      if (!isLoading && this.chart && s.length > 0 && c.length > 0) {
        this.chart.updateOptions({ xaxis: { categories: c } }, false, false);
        this.chart.updateSeries(s, false);
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.isBrowser || !this.chartElRef) return;

    const ApexChartsLib = (await import('apexcharts')).default;
    this.chart = new ApexChartsLib(
      this.chartElRef.nativeElement,
      this.buildOptions(),
    );
    await this.chart.render();

    // If data is already available (fast MSW response), push it immediately.
    const s = this.series();
    const c = this.categories();
    if (!this.loading() && s.length > 0 && c.length > 0) {
      this.chart.updateOptions({ xaxis: { categories: c } }, false, false);
      this.chart.updateSeries(s, false);
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.chart = null;
  }

  protected selectPeriod(p: ChartPeriod): void {
    this.periodChange.emit(p);
  }

  private buildOptions(): ApexCharts.ApexOptions {
    return {
      chart: {
        type: 'area',
        height: 220,
        toolbar:   { show: false },
        zoom:      { enabled: false },
        animations: {
          enabled: true,
          speed: 400,
          animateGradually: { enabled: true, delay: 50 },
          dynamicAnimation: { enabled: true, speed: 300 },
        },
        fontFamily: 'Montserrat, ui-sans-serif, system-ui, sans-serif',
        background: 'transparent',
      },
      series: [],
      colors: [CHART_THEME.light.primaryContainer],
      stroke: {
        curve: 'smooth',
        width: 2.5,
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.25,
          opacityTo: 0.02,
          stops: [0, 90, 100],
          colorStops: [
            { offset: 0,   color: CHART_THEME.light.primaryContainer, opacity: 0.25 },
            { offset: 100, color: CHART_THEME.light.primaryContainer, opacity: 0    },
          ],
        },
      },
      xaxis: {
        categories: [],
        axisBorder: { show: false },
        axisTicks:  { show: false },
        labels: {
          style: {
            colors:     CHART_THEME.light.labelColor,
            fontSize:   '11px',
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 500,
          },
        },
        crosshairs: { show: false },
      },
      yaxis:       { show: false },
      grid:        { show: false, padding: { top: -10, right: 0, bottom: 0, left: 0 } },
      dataLabels:  { enabled: false },
      tooltip: {
        theme: 'light',
        style: { fontSize: '12px', fontFamily: 'Montserrat, sans-serif' },
        y: {
          formatter: (val: number) =>
            new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0,
            }).format(val),
        },
      },
      legend:  { show: false },
      markers: { size: 0, hover: { size: 5, sizeOffset: 0 } },
    };
  }
}
