import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { LucideAngularModule, Plus } from 'lucide-angular';
import { AddOrderModalComponent } from '../../components/add-order-modal/add-order-modal';
import { OrderDrawerComponent } from '../../components/order-drawer/order-drawer';
import { OrderColumnComponent } from '../../components/order-column/order-column';
import { OrdersToolbarComponent } from '../../components/orders-toolbar/orders-toolbar';
import { OrdersFacade } from '../../facade/orders.facade';
import type { CreateOrderPayload, KanbanColumn, OrderFilters, SortOption } from '../../models/orders.model';
import { KitchenStatusBannerComponent } from '../../../kitchen/components/kitchen-status-banner/kitchen-status-banner';
import { KitchenFacade } from '../../../kitchen/facade/kitchen.facade';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    LucideAngularModule,
    AddOrderModalComponent,
    OrderColumnComponent,
    OrdersToolbarComponent,
    OrderDrawerComponent,
    KitchenStatusBannerComponent,
  ],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersPageComponent implements OnInit {
  protected readonly facade         = inject(OrdersFacade);
  protected readonly kitchenFacade  = inject(KitchenFacade);
  protected readonly PlusIcon       = Plus;

  ngOnInit(): void {
    this.facade.initialize();
    this.kitchenFacade.initialize();
  }

  protected onSearchChange(query: string): void {
    this.facade.setSearchQuery(query);
  }

  protected onFilterChange(event: { key: keyof OrderFilters; value: OrderFilters[keyof OrderFilters] }): void {
    this.facade.setFilter(event.key, event.value);
  }

  protected onSortChange(sort: SortOption): void {
    this.facade.setSort(sort);
  }

  protected onResetFilters(): void {
    this.facade.resetFilters();
  }

  protected onRefresh(): void {
    this.facade.refresh();
  }

  protected onViewDetails(orderId: string): void {
    this.facade.selectOrder(orderId);
  }

  protected onAdvanceStatus(orderId: string): void {
    this.facade.advanceStatus(orderId);
  }

  protected onCancelOrder(orderId: string): void {
    this.facade.cancelOrder(orderId);
  }

  protected onDrawerClose(): void {
    this.facade.selectOrder(null);
  }

  protected onDrawerAdvance(orderId: string): void {
    this.facade.advanceStatus(orderId);
  }

  protected onDrawerCancel(orderId: string): void {
    this.facade.cancelOrder(orderId);
  }

  protected onAddOrder(): void {
    this.facade.openAddOrderModal();
  }

  protected onModalConfirm(payload: CreateOrderPayload): void {
    this.facade.createOrder(payload);
  }

  protected onModalCancel(): void {
    this.facade.closeAddOrderModal();
  }

  protected trackColumn(_: number, col: KanbanColumn): string {
    return col.status;
  }
}
