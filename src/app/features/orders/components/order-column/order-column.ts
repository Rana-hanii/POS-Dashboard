import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { ClipboardList, LucideAngularModule } from 'lucide-angular';
import { OrderCardComponent } from '../order-card/order-card';
import type { KanbanColumn, Order } from '../../models/orders.model';

@Component({
  selector: 'app-order-column',
  standalone: true,
  imports: [LucideAngularModule, OrderCardComponent],
  templateUrl: './order-column.html',
  styleUrl: './order-column.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderColumnComponent {
  readonly column         = input.required<KanbanColumn>();
  readonly updatingIds    = input<ReadonlySet<string>>(new Set());
  readonly selectedId     = input<string | null>(null);
  readonly isLoading      = input(false);

  readonly viewDetails    = output<string>();
  readonly advanceStatus  = output<string>();
  readonly cancel         = output<string>();

  protected readonly EmptyIcon = ClipboardList;

  protected trackById(_: number, order: Order): string {
    return order.id;
  }
}
