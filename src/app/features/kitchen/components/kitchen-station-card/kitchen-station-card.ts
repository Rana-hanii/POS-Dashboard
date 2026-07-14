import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  Signal,
} from '@angular/core';
import {
  LucideAngularModule,
  Flame,
  Wind,
  Pizza,
  Salad,
  Coffee,
  IceCream,
  Loader,
  WifiOff,
  Wrench,
  CheckCircle2,
} from 'lucide-angular';

import { BUSY_THRESHOLD, KitchenStation, KitchenStationStatus, OVERLOAD_THRESHOLD } from '../../models/kitchen.model';
import { KitchenFacade } from '../../facade/kitchen.facade';
import { KitchenStationId } from '../../models/kitchen.model';

const STATION_ICONS: Record<KitchenStationId, typeof Flame> = {
  grill:    Flame,
  fryer:    Wind,
  pizza:    Pizza,
  salad:    Salad,
  drinks:   Coffee,
  desserts: IceCream,
};

interface StatusConfig {
  label: string;
  cssClass: string;
}

const STATUS_CONFIG: Record<KitchenStationStatus, StatusConfig> = {
  idle:        { label: 'Idle',        cssClass: 'status--idle'        },
  busy:        { label: 'Busy',        cssClass: 'status--busy'        },
  overloaded:  { label: 'Overloaded',  cssClass: 'status--overloaded'  },
  offline:     { label: 'Offline',     cssClass: 'status--offline'     },
  maintenance: { label: 'Maintenance', cssClass: 'status--maintenance' },
};

@Component({
  selector: 'app-kitchen-station-card',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (station(); as s) {
      <article
        class="ui-card station-card"
        [class.station-card--overloaded]="s.status === 'overloaded'"
        [class.station-card--offline]="s.status === 'offline'"
        role="region"
        [attr.aria-labelledby]="'station-' + s.id"
        [attr.aria-busy]="s.status === 'busy' || s.status === 'overloaded'"
      >
        <!-- ── Utilization ring ──────────────────────────────────── -->
        <div
          class="station-card__ring"
          [style]="ringStyle()"
          [attr.aria-label]="'Utilization: ' + s.utilizationPercent + '%'"
          role="img"
        >
          <lucide-icon
            [img]="stationIcon()"
            [size]="22"
            class="station-card__ring-icon"
            aria-hidden="true"
          />
          <span class="station-card__ring-pct">{{ s.utilizationPercent }}%</span>
        </div>

        <!-- ── Info ─────────────────────────────────────────────── -->
        <div class="station-card__info">
          <h3 [id]="'station-' + s.id" class="station-card__name">{{ s.name }}</h3>

          <span
            class="station-card__badge"
            [class]="statusConfig().cssClass"
          >{{ statusConfig().label }}</span>

          <div class="station-card__stats">
            <span>{{ s.currentLoad }}/{{ s.capacity }} orders</span>
            <span>~{{ s.avgPrepTimeMinutes }} min avg</span>
          </div>

          <div class="station-card__completed">
            <lucide-icon [img]="CheckIcon" [size]="12" aria-hidden="true" />
            {{ s.completedToday }} today
          </div>
        </div>

        <!-- ── Simulate actions ──────────────────────────────────── -->
        <div class="station-card__actions">
          @if (s.status !== 'overloaded') {
            <button
              class="sim-btn sim-btn--danger"
              (click)="simulate('overload')"
              [attr.aria-label]="'Simulate overload on ' + s.name"
              type="button"
              title="Simulate overload"
            >OL</button>
          }
          @if (s.status !== 'idle') {
            <button
              class="sim-btn sim-btn--ok"
              (click)="simulate('recover')"
              [attr.aria-label]="'Recover ' + s.name + ' station'"
              type="button"
              title="Recover station"
            >OK</button>
          }
        </div>
      </article>
    } @else {
      <div class="ui-card station-card station-card--skeleton" aria-busy="true">
        <div class="skeleton skeleton--ring"></div>
        <div class="skeleton-lines">
          <div class="skeleton skeleton--line"></div>
          <div class="skeleton skeleton--line skeleton--short"></div>
        </div>
      </div>
    }
  `,
  styleUrl: './kitchen-station-card.css',
})
export class KitchenStationCardComponent {
  readonly stationId = input.required<KitchenStationId>();

  private readonly facade = inject(KitchenFacade);

  protected readonly CheckIcon = CheckCircle2;

  protected readonly station: Signal<KitchenStation | null> = computed(
    () => this.facade.getStation(this.stationId())(),
  );

  protected readonly stationIcon = computed(
    () => STATION_ICONS[this.stationId()] ?? Flame,
  );

  protected readonly statusConfig = computed((): StatusConfig => {
    const s = this.station();
    return s ? STATUS_CONFIG[s.status] : STATUS_CONFIG['idle'];
  });

  protected readonly ringStyle = computed((): string => {
    const s = this.station();
    const pct = s?.utilizationPercent ?? 0;
    const color = pct >= OVERLOAD_THRESHOLD
      ? 'var(--color-error)'
      : pct >= BUSY_THRESHOLD
        ? 'var(--color-warning)'
        : 'var(--color-primary)';
    const bg = 'var(--color-outline-variant)';
    return `background: conic-gradient(${color} ${pct}%, ${bg} ${pct}%);`;
  });

  protected simulate(action: 'overload' | 'recover' | 'offline' | 'maintenance'): void {
    this.facade.simulateStation(this.stationId(), action);
  }
}
