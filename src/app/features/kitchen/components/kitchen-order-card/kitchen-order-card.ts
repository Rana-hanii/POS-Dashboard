import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { LucideAngularModule, Clock, AlertTriangle } from 'lucide-angular';

import { KitchenQueueItem } from '../../models/kitchen.model';
import { KitchenFacade } from '../../facade/kitchen.facade';

const TYPE_LABELS: Record<string, string> = {
  'dine-in':  'Dine In',
  'takeaway': 'Takeout',
  'delivery': 'Delivery',
};

const PRIORITY_COLORS: Record<string, string> = {
  vip:      'var(--color-primary)',
  priority: 'var(--color-warning)',
  normal:   'var(--color-neutral)',
};

@Component({
  selector: 'app-kitchen-order-card',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './kitchen-order-card.html',
  styleUrls: ['./kitchen-order-card.css'],
})
export class KitchenOrderCardComponent implements OnInit, OnDestroy {
  readonly item = input.required<KitchenQueueItem>();

  private readonly facade = inject(KitchenFacade);

  protected readonly ClockIcon = Clock;
  protected readonly AlertIcon = AlertTriangle;

  /** MM:SS elapsed timer, updates every second */
  protected readonly elapsedDisplay = signal('00:00');
  protected readonly isOverTime     = signal(false);

  /**
   * Local set of completed item IDs — toggled by kitchen staff ticking items.
   * Initialised from the server's completed flags; persists for this card
   * instance only (resets on next poll refresh).
   */
  protected readonly completedIds = signal<ReadonlySet<string>>(new Set());

  /** True when all items have been locally ticked. */
  protected readonly allChecked = computed(
    () => this.item().items.length > 0
       && this.item().items.every(i => this.completedIds().has(i.id)),
  );

  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Seed completedIds from the server state when the input item changes.
    effect(() => {
      const serverCompleted = new Set(
        this.item().items.filter(i => i.completed).map(i => i.id),
      );
      this.completedIds.set(serverCompleted);
    });
  }

  ngOnInit(): void {
    this.tick();
    this.timerId = setInterval(() => this.tick(), 1_000);
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) clearInterval(this.timerId);
  }

  protected readonly typeLabel = computed(
    () => TYPE_LABELS[this.item().orderType] ?? 'Dine In',
  );

  protected readonly priorityColor = computed(
    () => PRIORITY_COLORS[this.item().priority] ?? PRIORITY_COLORS['normal'],
  );

  protected readonly isUrgent = computed(
    () => this.item().hasDelay || this.item().priority === 'vip' || this.isOverTime(),
  );

  protected isItemDone(itemId: string): boolean {
    return this.completedIds().has(itemId);
  }

  protected toggleItem(itemId: string): void {
    this.completedIds.update(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }

  protected complete(): void {
    this.facade.completeOrder(this.item().orderId);
  }

  private tick(): void {
    const item        = this.item();
    const started     = new Date(item.createdAt).getTime();
    const totalSecs   = Math.floor((Date.now() - started) / 1_000);
    const TARGET_SECS = 20 * 60; // 20 min target
    const mins        = Math.floor(totalSecs / 60);
    const secs        = totalSecs % 60;
    this.elapsedDisplay.set(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    this.isOverTime.set(totalSecs > TARGET_SECS);
  }
}
