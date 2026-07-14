import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { OpsResponseBlock } from '../../models/ai-ops-chat.model';
import { BadgeComponent, type BadgeVariant } from '../../../../shared/ui/atoms/badge/badge';

type OpsTone = 'default' | 'success' | 'warning' | 'error';

const TONE_TO_BADGE_VARIANT: Record<OpsTone, BadgeVariant> = {
  default: 'neutral',
  success: 'success',
  warning: 'warning',
  error:   'error',
};

@Component({
  selector: 'app-ops-rich-card',
  standalone: true,
  imports: [RouterLink, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (block().type) {
      @case ('kpi') {
        <div class="ui-card rich rich--kpi">
          <h4 class="rich__title">{{ $any(block()).title }}</h4>
          <div class="rich__kpi-grid">
            @for (item of $any(block()).items; track item.label) {
              <div class="kpi" [class]="'kpi--' + (item.tone || 'default')">
                <span class="kpi__value">{{ item.value }}</span>
                <span class="kpi__label">{{ item.label }}</span>
              </div>
            }
          </div>
        </div>
      }
      @case ('station') {
        <div class="ui-card rich rich--station">
          <h4 class="rich__title">{{ $any(block()).name }} Station</h4>
          <div class="station__meter">
            <div
              class="station__fill"
              [style.width.%]="$any(block()).utilizationPercent"
            ></div>
          </div>
          <div class="station__meta">
            <span>{{ $any(block()).utilizationPercent }}% Capacity</span>
            <span>{{ $any(block()).activeOrders }} Active Orders</span>
            <span>Est. Delay {{ $any(block()).estimatedDelayMinutes }} min</span>
          </div>
          <app-badge variant="neutral" size="sm">{{ $any(block()).status }}</app-badge>
        </div>
      }
      @case ('link') {
        <a class="rich rich--link" [routerLink]="$any(block()).route">
          {{ $any(block()).label }} →
        </a>
      }
      @case ('badge') {
        <app-badge [variant]="toneToVariant($any(block()).tone)" size="sm">
          {{ $any(block()).label }}
        </app-badge>
      }
    }
  `,
  styleUrl: './ops-rich-card.css',
})
export class OpsRichCardComponent {
  readonly block = input.required<OpsResponseBlock>();

  protected toneToVariant(tone: OpsTone): BadgeVariant {
    return TONE_TO_BADGE_VARIANT[tone] ?? 'neutral';
  }
}
