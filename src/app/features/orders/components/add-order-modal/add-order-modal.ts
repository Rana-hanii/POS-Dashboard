import {
  animate,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { LucideAngularModule, ChevronDown, Minus, Plus, ShoppingBag, X } from 'lucide-angular';
import { startWith } from 'rxjs';
import type { CreateOrderItemPayload, CreateOrderPayload, OrderChannel, OrderPriority } from '../../models/orders.model';
import { calculatePricingBreakdown, calculateSubtotalCents } from '../../utils/order-pricing.util';
import { IS_BROWSER } from '../../../../core/providers/app.tokens';

// ── Menu presets (datalist suggestions) ────────────────────────────────────────

export const MENU_PRESETS: ReadonlyArray<{ name: string; priceCents: number }> = [
  { name: 'Signature Wagyu Burger',   priceCents: 2800 },
  { name: 'Truffle Pappardelle',       priceCents: 3400 },
  { name: 'Diver Scallops',            priceCents: 3400 },
  { name: 'Lobster Bisque',            priceCents: 1800 },
  { name: 'Reserve Wagyu Ribeye',      priceCents: 8500 },
  { name: 'Caprese Royale',            priceCents: 1850 },
  { name: 'Duck Confit',               priceCents: 4200 },
  { name: 'Lava Fondant',              priceCents: 1400 },
  { name: 'Smoked Old Fashioned',      priceCents: 1600 },
  { name: 'Botanist Fizz',             priceCents: 1500 },
];

// ── Channel / Priority options ─────────────────────────────────────────────────

const CHANNEL_OPTIONS: ReadonlyArray<{ value: OrderChannel; label: string; icon: string }> = [
  { value: 'dine-in',  label: 'Dine-In',  icon: '🍽️' },
  { value: 'takeaway', label: 'Takeaway',  icon: '🥡' },
  { value: 'delivery', label: 'Delivery',  icon: '🚴' },
];

const PRIORITY_OPTIONS: ReadonlyArray<{ value: OrderPriority; label: string }> = [
  { value: 'normal',   label: 'Normal'   },
  { value: 'priority', label: 'Priority' },
  { value: 'vip',      label: 'VIP'      },
];

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function atLeastOneItem(control: AbstractControl): ValidationErrors | null {
  const arr = control as FormArray;
  return arr.length > 0 ? null : { noItems: true };
}

@Component({
  selector: 'app-add-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, A11yModule],
  templateUrl: './add-order-modal.html',
  styleUrl: './add-order-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('backdropFade', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('180ms ease', style({ opacity: 1 })),
      ]),
      transition(':leave', [
        animate('140ms ease', style({ opacity: 0 })),
      ]),
    ]),
    trigger('modalScale', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.94) translateY(-12px)' }),
        animate('220ms cubic-bezier(0, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' })),
      ]),
      transition(':leave', [
        animate('160ms ease', style({ opacity: 0, transform: 'scale(0.94) translateY(-8px)' })),
      ]),
    ]),
  ],
})
export class AddOrderModalComponent implements OnInit, OnDestroy {

  // ── Outputs ────────────────────────────────────────────────────────────────

  readonly confirm = output<CreateOrderPayload>();
  readonly cancel  = output<void>();

  // ── DI ────────────────────────────────────────────────────────────────────

  private readonly fb        = inject(FormBuilder);
  private readonly isBrowser = inject(IS_BROWSER);

  /** Element focused before the modal opened — restored on close/destroy. */
  private previouslyFocusedElement: HTMLElement | null = null;

  // ── Form ──────────────────────────────────────────────────────────────────

  readonly form = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    phoneNumber:  [''],
    channel:      ['dine-in' as OrderChannel, Validators.required],
    priority:     ['normal'  as OrderPriority, Validators.required],
    tableNumber:  ['Table 01', Validators.required],
    items:        this.fb.array<FormGroup>([], atLeastOneItem),
  });

  /**
   * toSignal wraps form.valueChanges so computed() can track form mutations.
   * startWith emits the current form value immediately so computed() has an
   * initial value before any user interaction.
   */
  protected readonly formValues = toSignal(
    this.form.valueChanges.pipe(startWith(this.form.value)),
  );

  // ── View state ────────────────────────────────────────────────────────────

  protected readonly isSubmitting     = signal(false);
  /** Index of the currently open item-name dropdown; null = all closed. */
  protected readonly openDropdownIdx  = signal<number | null>(null);
  protected readonly channelOpts      = CHANNEL_OPTIONS;
  protected readonly priorityOpts     = PRIORITY_OPTIONS;
  protected readonly menuPresets      = MENU_PRESETS;
  protected readonly PlusIcon         = Plus;
  protected readonly MinusIcon        = Minus;
  protected readonly XIcon            = X;
  protected readonly BagIcon          = ShoppingBag;
  protected readonly ChevronIcon      = ChevronDown;

  // ── Computed ──────────────────────────────────────────────────────────────

  protected readonly tableLabel = computed(() => {
    const ch = this.form.get('channel')?.value as OrderChannel;
    switch (ch) {
      case 'delivery': return 'Delivery Address / Zone';
      case 'takeaway': return 'Counter / Bar';
      default:         return 'Table Number';
    }
  });

  protected readonly tablePlaceholder = computed(() => {
    const ch = this.form.get('channel')?.value as OrderChannel;
    switch (ch) {
      case 'delivery': return 'e.g. Delivery #12';
      case 'takeaway': return 'e.g. Bar 04';
      default:         return 'e.g. Table 07';
    }
  });

  protected readonly subtotalCents = computed(() => {
    const items = (this.formValues()?.items ?? []) as Array<{ unitPriceCents: number; quantity: number }>;
    return calculateSubtotalCents(items);
  });

  protected readonly totalCents = computed(
    () => calculatePricingBreakdown(this.subtotalCents()).totalCents,
  );

  protected readonly formattedTotal = computed(() => formatCents(this.totalCents()));

  /** Per-item price display — reads via formValues() so OnPush sees the change. */
  protected getItemPrice(index: number): number {
    const items = (this.formValues()?.items ?? []) as Array<{ unitPriceCents: number }>;
    return Number(items[index]?.unitPriceCents) || 0;
  }

  /** Currently selected item name for the custom dropdown trigger label. */
  protected getItemName(index: number): string {
    const items = (this.formValues()?.items ?? []) as Array<{ name: string }>;
    return items[index]?.name ?? '';
  }

  // ── Getters ───────────────────────────────────────────────────────────────

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  ngOnInit(): void {
    if (this.isBrowser) {
      document.body.style.overflow = 'hidden';
      this.previouslyFocusedElement = document.activeElement as HTMLElement | null;
    }
    this.addItem(); // start with one empty row
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    document.body.style.overflow = '';
    // Restore focus to whatever triggered the modal (e.g. the "New Order" button).
    this.previouslyFocusedElement?.focus?.();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.openDropdownIdx() !== null) {
      this.openDropdownIdx.set(null);
    } else {
      this.onCancel();
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openDropdownIdx.set(null);
  }

  // ── Channel change ─────────────────────────────────────────────────────────

  protected selectChannel(channel: OrderChannel): void {
    this.form.patchValue({ channel });
    const defaults: Record<OrderChannel, string> = {
      'dine-in':  'Table 01',
      'takeaway': 'Bar 04',
      'delivery': 'Delivery #1',
    };
    this.form.patchValue({ tableNumber: defaults[channel] });
  }

  protected selectPriority(priority: OrderPriority): void {
    this.form.patchValue({ priority });
  }

  // ── Item management ────────────────────────────────────────────────────────

  protected addItem(): void {
    this.items.push(this.fb.group({
      name:          ['', Validators.required],
      quantity:      [1,  [Validators.required, Validators.min(1)]],
      unitPriceCents:[0,  [Validators.required, Validators.min(0)]],
    }));
  }

  protected removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      if (this.openDropdownIdx() === index) this.openDropdownIdx.set(null);
    }
  }

  protected incrementQty(index: number): void {
    const ctrl = this.items.at(index).get('quantity');
    if (ctrl) ctrl.setValue((ctrl.value as number) + 1);
  }

  protected decrementQty(index: number): void {
    const ctrl = this.items.at(index).get('quantity');
    if (ctrl && (ctrl.value as number) > 1) {
      ctrl.setValue((ctrl.value as number) - 1);
    }
  }

  /** Toggle the custom dropdown for item at `index`. Stops event propagation so
   *  the document:click handler doesn't immediately close it. */
  protected toggleItemDropdown(index: number, event: Event): void {
    event.stopPropagation();
    this.items.at(index).get('name')?.markAsTouched();
    this.openDropdownIdx.update(cur => cur === index ? null : index);
  }

  /** User picked a preset from the custom dropdown. */
  protected selectPreset(index: number, preset: { name: string; priceCents: number }, event: Event): void {
    event.stopPropagation();
    this.items.at(index).patchValue({ name: preset.name, unitPriceCents: preset.priceCents });
    this.openDropdownIdx.set(null);
  }

  protected itemGroup(index: number): FormGroup {
    return this.items.at(index) as FormGroup;
  }

  protected formatCentsDisplay(cents: number): string {
    return formatCents(cents);
  }

  // ── Submit / cancel ────────────────────────────────────────────────────────

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.value;
    const payload: CreateOrderPayload = {
      customerName: raw.customerName!,
      phoneNumber:  raw.phoneNumber || undefined,
      channel:      raw.channel as OrderChannel,
      priority:     raw.priority as OrderPriority,
      tableNumber:  raw.tableNumber!,
      items:        (raw.items as CreateOrderItemPayload[]),
    };

    this.confirm.emit(payload);
  }

  protected onCancel(): void {
    this.cancel.emit();
  }

  protected trackByIndex(index: number): number {
    return index;
  }
}
