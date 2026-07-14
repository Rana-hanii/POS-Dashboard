import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LucideAngularModule, AlertTriangle, Clock, Flame } from 'lucide-angular';

import { KitchenFacade } from '../../facade/kitchen.facade';
import { KitchenQueueItem } from '../../models/kitchen.model';

type Priority = KitchenQueueItem['priority'];

const PRIORITY_CLASSES: Record<Priority, string> = {
  normal:   'badge--normal',
  priority: 'badge--priority',
  vip:      'badge--vip',
};

@Component({
  selector: 'app-kitchen-queue-panel',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="queue-panel" aria-label="Active order queue">
      <header class="queue-panel__header">
        <h3 class="queue-panel__title">Order Queue</h3>
        <span class="queue-panel__count" aria-live="polite">{{ queue().length }} orders</span>
      </header>

      <div class="queue-panel__list" role="list">
        @if (queue().length === 0) {
          <div class="queue-panel__empty">No active orders in queue</div>
        }
        @for (item of queue(); track item.orderId) {
          <div class="queue-item" role="listitem" [class.queue-item--delayed]="item.hasDelay">
            <!-- ── Order number ─────────────────────────────────── -->
            <div class="queue-item__num">
              <span class="queue-item__hash">#</span>{{ item.orderNumber }}
            </div>

            <!-- ── Badges ──────────────────────────────────────── -->
            <div class="queue-item__badges">
              <span class="badge" [class]="priorityClass(item.priority)">
                {{ item.priority }}
              </span>
              <span class="badge badge--station">{{ item.stationId }}</span>
            </div>

            <!-- ── Timing ──────────────────────────────────────── -->
            <div class="queue-item__timing">
              <span class="queue-item__wait">
                <lucide-icon [img]="ClockIcon" [size]="12" aria-hidden="true" />
                {{ item.waitingMinutes }}m waiting
              </span>
              @if (item.hasDelay) {
                <span class="queue-item__delay" role="status" aria-label="Delayed by {{ item.delayMinutes }} minutes">
                  <lucide-icon [img]="AlertIcon" [size]="12" aria-hidden="true" />
                  +{{ item.delayMinutes }}m delay
                </span>
              }
            </div>

            <!-- ── ETA ─────────────────────────────────────────── -->
            <div class="queue-item__eta">
              <lucide-icon [img]="FlameIcon" [size]="12" aria-hidden="true" />
              {{ formatEta(item.estimatedCompletionAt) }}
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styleUrl: './kitchen-queue-panel.css',
})
export class KitchenQueuePanelComponent {
  private readonly facade = inject(KitchenFacade);

  protected readonly ClockIcon = Clock;
  protected readonly AlertIcon = AlertTriangle;
  protected readonly FlameIcon = Flame;

  protected readonly queue = this.facade.queue;

  protected priorityClass(p: Priority): string {
    return PRIORITY_CLASSES[p] ?? PRIORITY_CLASSES['normal'];
  }

  protected formatEta(iso: string): string {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  }
}
