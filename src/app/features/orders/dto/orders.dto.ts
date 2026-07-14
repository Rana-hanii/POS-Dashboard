/**
 * Raw API response shapes (DTOs).
 * These exactly mirror the MockOrder structure returned by MSW handlers.
 * The adapter layer maps these to domain models — never use DTOs in components.
 */

export interface OrderItemDto {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPrice: number;   // in cents — matches MockOrderItem.unitPrice
  readonly notes?: string;
  readonly completed: boolean;
}

export interface OrderDto {
  readonly id: string;
  readonly orderNumber: number;
  readonly status: string;
  readonly type: string;        // 'dine-in' | 'takeaway' | 'delivery' → maps to channel
  readonly priority: string;
  readonly tableNumber: string;
  readonly customerName: string;
  readonly phoneNumber?: string;
  readonly serverName: string;
  readonly items: OrderItemDto[];
  readonly subtotalCents: number;
  readonly taxCents: number;
  readonly serviceChargeCents: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly estimatedReadyAt?: string;
  readonly kitchenStartedAt?: string;
  readonly kitchenDelayMinutes?: number;
  readonly aiNote?: string;
  readonly isCancelled?: boolean;
}

export interface OrdersResponseDto {
  readonly orders: OrderDto[];
  readonly total: number;
}
