/**
 * orders.adapter.ts — Pure DTO → Domain Model mapping functions.
 *
 * No side effects, no dependency injection, no `any`.
 * Easily unit-tested in isolation.
 */

import type { OrderDto, OrderItemDto } from '../dto/orders.dto';
import type { Order, OrderChannel, OrderItem, OrderPriority, OrderStatus } from '../models/orders.model';

export function adaptOrderItem(dto: OrderItemDto): OrderItem {
  return {
    id:            dto.id,
    name:          dto.name,
    quantity:      dto.quantity,
    unitPriceCents: dto.unitPrice,   // rename: unitPrice → unitPriceCents
    notes:         dto.notes,
    completed:     dto.completed,
  };
}

export function adaptOrder(dto: OrderDto): Order {
  const items = dto.items.map(adaptOrderItem);
  return {
    id:                 dto.id,
    orderNumber:        dto.orderNumber,
    status:             dto.status as OrderStatus,
    channel:            dto.type as OrderChannel,   // type → channel
    priority:           dto.priority as OrderPriority,
    tableNumber:        dto.tableNumber,
    customerName:       dto.customerName,
    phoneNumber:        dto.phoneNumber,
    serverName:         dto.serverName,
    items,
    itemCount:          items.reduce((sum, i) => sum + i.quantity, 0),
    subtotalCents:      dto.subtotalCents,
    taxCents:           dto.taxCents,
    serviceChargeCents: dto.serviceChargeCents,
    totalCents:         dto.subtotalCents + dto.taxCents + dto.serviceChargeCents,
    createdAt:          dto.createdAt,
    updatedAt:          dto.updatedAt,
    estimatedReadyAt:   dto.estimatedReadyAt,
    kitchenStartedAt:   dto.kitchenStartedAt,
    kitchenDelayMinutes: dto.kitchenDelayMinutes,
    aiNote:             dto.aiNote,
    isCancelled:        dto.isCancelled,
  };
}

export function adaptOrders(dtos: OrderDto[]): Order[] {
  return dtos.map(adaptOrder);
}
