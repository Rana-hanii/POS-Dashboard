import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { LucideAngularModule, AlertTriangle, X, ChefHat } from 'lucide-angular';

import { KitchenFacade } from '../../facade/kitchen.facade';

@Component({
  selector: 'app-kitchen-status-banner',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div
        class="kitchen-banner"
        role="alert"
        aria-live="assertive"
        [class.kitchen-banner--critical]="isCritical()"
        [class.kitchen-banner--busy]="!isCritical()"
      >
        <div class="kitchen-banner__inner">
          <span class="kitchen-banner__icon">
            <lucide-icon [img]="AlertIcon" [size]="18" aria-hidden="true" />
          </span>
          <span class="kitchen-banner__text">
            @if (isCritical()) {
              <strong>Kitchen Critical</strong> — Load at {{ loadPct() }}%.
              Expect delays. New orders are auto-prioritised.
            } @else {
              <strong>Kitchen Busy</strong> — Load at {{ loadPct() }}%.
              Prep times may be extended.
            }
          </span>
          <span class="kitchen-banner__stations">
            @for (s of criticalStationNames(); track s) {
              <span class="kitchen-banner__badge">{{ s }}</span>
            }
          </span>
        </div>
        <button
          class="kitchen-banner__dismiss"
          (click)="dismiss()"
          aria-label="Dismiss kitchen alert"
          type="button"
        >
          <lucide-icon [img]="XIcon" [size]="16" aria-hidden="true" />
        </button>
      </div>
    }
  `,
  styleUrl: './kitchen-status-banner.css',
})
export class KitchenStatusBannerComponent implements OnInit {
  private readonly facade = inject(KitchenFacade);

  protected readonly AlertIcon = AlertTriangle;
  protected readonly XIcon     = X;
  protected readonly ChefIcon  = ChefHat;

  private readonly _dismissed = signal(false);

  protected readonly isCritical = computed(
    () => this.facade.overallStatus() === 'critical',
  );
  protected readonly isBusy = computed(
    () => this.facade.overallStatus() === 'busy',
  );
  protected readonly loadPct = this.facade.loadPercent;

  protected readonly visible = computed(
    () => !this._dismissed() && (this.isCritical() || this.isBusy()),
  );

  protected readonly criticalStationNames = computed(() => {
    const overview = this.facade.overview();
    return (overview?.stations ?? [])
      .filter(s => s.status === 'overloaded')
      .map(s => s.name)
      .slice(0, 3);
  });

  ngOnInit(): void {
    this._dismissed.set(false);
  }

  protected dismiss(): void {
    this._dismissed.set(true);
  }
}
