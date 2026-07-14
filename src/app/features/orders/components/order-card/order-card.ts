import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronRight,
  Clock,
  LucideAngularModule,
  Package,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-angular';
import { BadgeComponent } from '../../../../shared/ui/atoms/badge/badge';
import type { BadgeVariant } from '../../../../shared/ui/atoms/badge/badge';
import { AiAssistantFacade } from '../../../ai-assistant/facade/ai-assistant.facade';
import type { Order, OrderStatus } from '../../models/orders.model';
import {
  NEXT_STATUS,
  ORDER_CHANNEL_DISPLAY,
  ORDER_PRIORITY_DISPLAY,
  ORDER_STATUS_NEXT_LABEL,
} from '../../models/orders.model';

@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [LucideAngularModule, BadgeComponent],
  templateUrl: './order-card.html',
  styleUrl: './order-card.css',
  animations: [
    trigger('cardAnimate', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px)' }),
        animate('200ms cubic-bezier(0, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCardComponent {
  readonly order      = input.required<Order>();
  readonly isUpdating = input(false);
  readonly isSelected = input(false);

  readonly viewDetails   = output<string>();
  readonly advanceStatus = output<string>();
  readonly cancel        = output<string>();

  private readonly aiFacade = inject(AiAssistantFacade);

  // Icons
  protected readonly TruckIcon   = Truck;
  protected readonly PackageIcon = Package;
  protected readonly DineIcon    = UtensilsCrossed;
  protected readonly ClockIcon   = Clock;
  protected readonly AlertIcon   = AlertTriangle;
  protected readonly AiIcon      = BrainCircuit;
  protected readonly AiCheckIcon = Check;
  protected readonly NextIcon    = ChevronRight;
  protected readonly CancelIcon  = X;
  protected readonly ArrowIcon   = ArrowRight;

  // Computed view-model
  protected readonly channelConfig  = computed(() => ORDER_CHANNEL_DISPLAY[this.order().channel]);
  protected readonly priorityConfig = computed(() => ORDER_PRIORITY_DISPLAY[this.order().priority]);

  // AI status chip
  protected readonly aiState  = computed(() => this.aiFacade.getOrderState(this.order().id)());
  protected readonly aiStatus = computed(() => this.aiState().status);
  protected readonly aiConfidence = computed(() => Math.round(this.aiState().confidenceScore * 100));

  protected readonly canAdvance = computed(() =>
    NEXT_STATUS[this.order().status] !== null && !this.order().isCancelled,
  );

  protected readonly nextLabel = computed(() =>
    ORDER_STATUS_NEXT_LABEL[this.order().status] ?? '',
  );

  protected readonly hasDelay = computed(() =>
    (this.order().kitchenDelayMinutes ?? 0) > 0,
  );

  protected readonly waitingMinutes = computed(() => {
    const created = new Date(this.order().createdAt).getTime();
    return Math.floor((Date.now() - created) / 60_000);
  });

  protected readonly formattedTotal = computed(() =>
    formatCents(this.order().totalCents),
  );

  protected readonly relativeTime = computed(() =>
    relativeTime(this.order().updatedAt),
  );

  protected onViewDetails(): void {
    this.viewDetails.emit(this.order().id);
  }

  protected onAdvance(): void {
    if (this.canAdvance() && !this.isUpdating()) {
      this.advanceStatus.emit(this.order().id);
    }
  }

  protected onCancel(): void {
    if (!this.isUpdating() && this.order().status !== 'completed') {
      this.cancel.emit(this.order().id);
    }
  }
}

// ── Pure helpers ───────────────────────────────────────────────────────────────

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function relativeTime(iso: string): string {
  const diffMs  = Date.now() - new Date(iso).getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1)  return 'just now';
  if (diffMin === 1) return '1 min ago';
  if (diffMin < 60) return `${diffMin} min ago`;
  const h = Math.floor(diffMin / 60);
  return `${h}h ago`;
}
