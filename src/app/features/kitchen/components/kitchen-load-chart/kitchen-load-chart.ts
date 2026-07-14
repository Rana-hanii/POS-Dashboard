import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
} from 'ng-apexcharts';

import { KitchenFacade } from '../../facade/kitchen.facade';
import { ALL_STATION_IDS } from '../../models/kitchen.model';

@Component({
  selector: 'app-kitchen-load-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chart-section">
      <div class="chart-card" role="img" aria-label="Kitchen load timeline chart">
        <h4 class="chart-card__title">Load Timeline</h4>
        @if (hasTimelineData()) {
          <apx-chart
            [series]="timelineSeries()"
            [chart]="timelineChart"
            [xaxis]="timelineXaxis()"
            [yaxis]="timelineYaxis"
            [stroke]="timelineStroke"
            [fill]="timelineFill"
            [dataLabels]="dataLabels"
            [grid]="gridConfig"
            [tooltip]="timelineTooltip"
            [colors]="timelineColors"
          />
        } @else {
          <div class="chart-placeholder">
            <span>Collecting load data…</span>
          </div>
        }
      </div>

      <div class="chart-card" role="img" aria-label="Per-station utilization chart">
        <h4 class="chart-card__title">Station Utilization</h4>
        @if (hasRadialData()) {
          <apx-chart
            [series]="radialSeries()"
            [chart]="radialChart"
            [labels]="radialLabels()"
            [plotOptions]="radialPlot"
            [legend]="radialLegend"
            [colors]="radialColors"
          />
        } @else {
          <div class="chart-placeholder">
            <span>Loading stations…</span>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './kitchen-load-chart.css',
})
export class KitchenLoadChartComponent {
  private readonly facade = inject(KitchenFacade);

  protected readonly hasTimelineData = computed(() => this.facade.history().length > 0);
  protected readonly hasRadialData = computed(() => this.facade.overview() !== null);

  // ── Timeline (area) ────────────────────────────────────────────────────────
  protected readonly timelineChart: ApexChart = {
    type: 'area',
    height: 220,
    toolbar: { show: false },
    zoom: { enabled: false },
    animations: { enabled: true, speed: 400 },
    background: 'transparent',
  };

  protected readonly timelineStroke: ApexStroke = {
    curve: 'smooth',
    width: 2,
  };

  protected readonly timelineFill: ApexFill = {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [0, 90, 100],
    },
  };

  protected readonly dataLabels: ApexDataLabels = { enabled: false };

  protected readonly gridConfig: ApexGrid = {
    borderColor: '#d2c4b2',
    strokeDashArray: 4,
    xaxis: { lines: { show: false } },
  };

  protected readonly timelineYaxis: ApexYAxis = {
    min: 0,
    max: 100,
    labels: {
      style: { colors: '#817565', fontSize: '11px' },
      formatter: (v: number) => `${Math.round(v)}%`,
    },
  };

  protected readonly timelineTooltip: ApexTooltip = {
    x: { format: 'HH:mm:ss' },
    y: { formatter: (v: number) => `${Math.round(v)}%` },
  };

  protected readonly timelineColors = ['#7d5800'];

  protected readonly timelineSeries = computed<ApexAxisChartSeries>(() => {
    const history = this.facade.history();
    return [{
      name: 'Load %',
      data: history.map(p => ({
        x: new Date(p.timestamp).getTime(),
        y: p.loadPercent,
      })),
    }];
  });

  protected readonly timelineXaxis = computed<ApexXAxis>(() => ({
    type: 'datetime',
    labels: { style: { colors: '#817565', fontSize: '11px' } },
    axisBorder: { show: false },
    axisTicks: { show: false },
  }));

  // ── Radial (station utilization) ───────────────────────────────────────────
  protected readonly radialChart: ApexChart = {
    type: 'radialBar',
    height: 240,
    toolbar: { show: false },
    background: 'transparent',
  };

  protected readonly radialPlot: ApexPlotOptions = {
    radialBar: {
      hollow: { size: '22%' },
      track: { background: '#f0eded' },
      dataLabels: {
        name: { fontSize: '11px', color: '#4f4537' },
        value: {
          fontSize: '12px',
          color: '#1b1c1c',
          formatter: (v: number) => `${Math.round(v)}%`,
        },
        total: {
          show: true,
          label: 'Avg',
          color: '#4f4537',
          formatter: (w: { globals: { seriesTotals: number[] } }) => {
            const totals = w.globals.seriesTotals;
            if (!totals.length) return '0%';
            const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
            return `${Math.round(avg)}%`;
          },
        },
      },
    },
  };

  protected readonly radialLegend: ApexLegend = { show: false };

  protected readonly radialColors = [
    '#7d5800',
    '#d7a74f',
    '#645e4f',
    '#375f96',
    '#1a6b3a',
    '#7a4f00',
  ];

  protected readonly radialSeries = computed<ApexNonAxisChartSeries>(() => {
    const overview = this.facade.overview();
    return ALL_STATION_IDS.map(id => {
      const station = overview?.stations.find(s => s.id === id);
      return station?.utilizationPercent ?? 0;
    });
  });

  protected readonly radialLabels = computed(() =>
    ALL_STATION_IDS.map(id => {
      const station = this.facade.overview()?.stations.find(s => s.id === id);
      return station?.name ?? id;
    }),
  );
}
