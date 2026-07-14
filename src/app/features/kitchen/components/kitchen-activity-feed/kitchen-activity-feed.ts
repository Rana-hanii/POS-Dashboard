import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  LucideAngularModule,
  Info,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Radio,
} from 'lucide-angular';

import { KitchenFacade } from '../../facade/kitchen.facade';
import { KitchenActivityEvent, KitchenEventSeverity } from '../../models/kitchen.model';

const SEVERITY_ICONS: Record<KitchenEventSeverity, typeof Info> = {
  info:     Info,
  warning:  AlertTriangle,
  critical: AlertOctagon,
  success:  CheckCircle2,
};

@Component({
  selector: 'app-kitchen-activity-feed',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="feed-panel" aria-label="Kitchen activity feed">
      <header class="feed-panel__header">
        <span class="feed-panel__title">Live Events</span>
        <span class="feed-panel__indicator" aria-hidden="true">
          <lucide-icon [img]="RadioIcon" [size]="14" />
        </span>
      </header>

      <div class="feed-panel__list" aria-live="polite" aria-relevant="additions">
        @if (events().length === 0) {
          <div class="feed-panel__empty">No events yet…</div>
        }
        @for (event of events(); track event.id) {
          @defer (on viewport) {
            <div class="feed-item" [class]="'feed-item--' + event.severity">
              <span class="feed-item__icon" [attr.aria-label]="event.severity">
                <lucide-icon [img]="severityIcon(event.severity)" [size]="14" aria-hidden="true" />
              </span>
              <div class="feed-item__body">
                <p class="feed-item__msg">{{ event.message }}</p>
                <time class="feed-item__time" [dateTime]="event.timestamp">
                  {{ formatTime(event.timestamp) }}
                </time>
              </div>
            </div>
          } @placeholder {
            <div class="feed-item feed-item--skeleton" aria-hidden="true">
              <div class="skeleton skeleton--icon"></div>
              <div class="skeleton skeleton--line"></div>
            </div>
          }
        }
      </div>
    </section>
  `,
  styleUrl: './kitchen-activity-feed.css',
})
export class KitchenActivityFeedComponent {
  private readonly facade = inject(KitchenFacade);

  protected readonly RadioIcon = Radio;

  protected readonly events = this.facade.events;

  protected severityIcon(severity: KitchenEventSeverity): typeof Info {
    return SEVERITY_ICONS[severity] ?? Info;
  }

  protected formatTime(iso: string): string {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '--:--:--';
    }
  }
}
