import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  viewChild,
} from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { animate, style, transition, trigger } from '@angular/animations';
import {
  AlertTriangle,
  ChefHat,
  CheckCircle2,
  Clock,
  CreditCard,
  LucideAngularModule,
  Phone,
  User,
  X,
} from 'lucide-angular';
import { BadgeComponent } from '../../../../shared/ui/atoms/badge/badge';
import type { BadgeVariant } from '../../../../shared/ui/atoms/badge/badge';
import { AiPanelComponent } from '../../../ai-assistant/components/ai-panel/ai-panel';
import type { Order, OrderItem, OrderStatus } from '../../models/orders.model';
import { NEXT_STATUS } from '../../models/orders.model';
import { IS_BROWSER } from '../../../../core/providers/app.tokens';

interface TimelineStep {
  readonly label: string;
  readonly time: string | null;
  readonly done: boolean;
  readonly active: boolean;
}

const STATUS_ORDER: OrderStatus[] = ['new', 'in-progress', 'ready', 'delivered', 'completed'];
const STATUS_LABEL: Record<OrderStatus, string> = {
  'new':         'Order Received',
  'in-progress': 'Kitchen Started',
  'ready':       'Ready for Service',
  'delivered':   'Delivered',
  'completed':   'Completed',
};

const CHANNEL_VARIANT: Record<string, BadgeVariant> = {
  'dine-in':  'info',
  'takeaway': 'secondary',
  'delivery': 'warning',
};

const PRIORITY_VARIANT: Record<string, BadgeVariant> = {
  normal:   'neutral',
  priority: 'warning',
  vip:      'primary',
};

@Component({
  selector: 'app-order-drawer',
  standalone: true,
  imports: [LucideAngularModule, BadgeComponent, AiPanelComponent, A11yModule],
  templateUrl: './order-drawer.html',
  styleUrl: './order-drawer.css',
  animations: [
    trigger('backdropFade', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0 })),
      ]),
    ]),
    trigger('drawerSlide', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('300ms cubic-bezier(0, 0, 0.2, 1)', style({ transform: 'translateX(0)' })),
      ]),
      transition(':leave', [
        animate('200ms cubic-bezier(0.4, 0, 1, 1)', style({ transform: 'translateX(100%)' })),
      ]),
    ]),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDrawerComponent implements OnInit, OnDestroy {
  readonly order      = input.required<Order>();
  readonly isUpdating = input(false);

  readonly close         = output<void>();
  readonly advanceStatus = output<string>();
  readonly cancelOrder   = output<string>();

  // Icons
  protected readonly UserIcon    = User;
  protected readonly PhoneIcon   = Phone;
  protected readonly ClockIcon   = Clock;
  protected readonly CheckIcon   = CheckCircle2;
  protected readonly CardIcon    = CreditCard;
  protected readonly ChefIcon    = ChefHat;
  protected readonly AlertIcon   = AlertTriangle;
  protected readonly CloseIcon   = X;

  private readonly isBrowser = inject(IS_BROWSER);
  private readonly panelRef  = viewChild<ElementRef<HTMLElement>>('drawerPanel');

  /** Element focused before the drawer opened — restored on close/destroy. */
  private previouslyFocusedElement: HTMLElement | null = null;

  constructor() {
    // Refocus inside drawer when order changes
    effect(() => {
      void this.order();
      setTimeout(() => this.panelRef()?.nativeElement.focus(), 50);
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    // Prevent body scroll while drawer is open
    document.body.style.overflow = 'hidden';
    this.previouslyFocusedElement = document.activeElement as HTMLElement | null;
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;

    document.body.style.overflow = '';
    // Restore focus to whatever triggered the drawer (e.g. the order card).
    this.previouslyFocusedElement?.focus?.();
  }

  @HostListener('keydown.escape')
  onEscape(): void {
    this.onClose();
  }

  // ── View model ────────────────────────────────────────────────────────────

  protected get channelVariant(): BadgeVariant {
    return CHANNEL_VARIANT[this.order().channel] ?? 'neutral';
  }

  protected get channelLabel(): string {
    const map: Record<string, string> = {
      'dine-in':  'Dine-in',
      'takeaway': 'Takeaway',
      'delivery': 'Delivery',
    };
    return map[this.order().channel] ?? this.order().channel;
  }

  protected get priorityVariant(): BadgeVariant {
    return PRIORITY_VARIANT[this.order().priority] ?? 'neutral';
  }

  protected get priorityLabel(): string {
    const map: Record<string, string> = { normal: 'Normal', priority: 'Priority', vip: 'VIP' };
    return map[this.order().priority] ?? this.order().priority;
  }

  protected get canAdvance(): boolean {
    return NEXT_STATUS[this.order().status] !== null && !this.order().isCancelled;
  }

  protected get canCancel(): boolean {
    return this.order().status !== 'completed' && !this.order().isCancelled;
  }

  protected get nextStatusLabel(): string {
    const next = NEXT_STATUS[this.order().status];
    const labels: Partial<Record<OrderStatus, string>> = {
      'in-progress': 'Start Preparation',
      'ready':       'Mark as Ready',
      'delivered':   'Mark as Delivered',
      'completed':   'Mark as Completed',
    };
    return next ? (labels[next] ?? 'Advance') : '';
  }

  protected readonly timeline = computed<TimelineStep[]>(() => {
    const order      = this.order();
    const statusIdx  = STATUS_ORDER.indexOf(order.status);

    return STATUS_ORDER.map((status, idx) => ({
      label:  STATUS_LABEL[status],
      time:   idx < statusIdx ? order.updatedAt
            : idx === statusIdx ? order.updatedAt
            : null,
      done:   idx < statusIdx,
      active: idx === statusIdx,
    }));
  });

  protected readonly formattedSubtotal = computed(() => formatCents(this.order().subtotalCents));
  protected readonly formattedTax      = computed(() => formatCents(this.order().taxCents));
  protected readonly formattedService  = computed(() => formatCents(this.order().serviceChargeCents));
  protected readonly formattedTotal    = computed(() => formatCents(this.order().totalCents));

  protected trackItem(_: number, item: OrderItem): string {
    return item.id;
  }

  protected onClose(): void {
    this.close.emit();
  }

  protected onAdvance(): void {
    if (!this.isUpdating()) {
      this.advanceStatus.emit(this.order().id);
    }
  }

  protected onCancel(): void {
    if (!this.isUpdating()) {
      this.cancelOrder.emit(this.order().id);
    }
  }

  protected formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  protected formatItemPrice(item: OrderItem): string {
    return formatCents(item.quantity * item.unitPriceCents);
  }
}

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
