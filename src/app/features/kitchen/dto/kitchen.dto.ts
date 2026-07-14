/**
 * Raw API response shapes from GET /api/kitchen/*.
 * The adapter maps these to domain models — never use DTOs in components.
 */

export interface KitchenStationDto {
  readonly id: string;
  readonly name: string;
  readonly capacity: number;
  readonly currentLoad: number;
  readonly utilizationPercent: number;
  readonly status: string;
  readonly avgPrepTimeMinutes: number;
  readonly completedToday: number;
  readonly activeOrderIds: string[];
}

export interface KitchenOverviewDto {
  readonly status: string;
  readonly loadPercent: number;
  readonly activeChefs: number;
  readonly activeOrders: number;
  readonly delayedOrders: number;
  readonly avgPrepTimeMinutes: number;
  readonly efficiency: number;
  readonly throughputPerHour: number;
  readonly stations: KitchenStationDto[];
  readonly updatedAt: string;
}

export interface KitchenTicketItemDto {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly notes?: string;
  readonly completed: boolean;
}

export interface KitchenQueueItemDto {
  readonly orderId: string;
  readonly orderNumber: number;
  readonly priority: string;
  readonly stationId: string;
  readonly estimatedCompletionAt: string;
  readonly waitingMinutes: number;
  readonly hasDelay: boolean;
  readonly delayMinutes: number;
  readonly tableNumber: string;
  readonly customerName: string;
  readonly orderType: string;
  readonly items: KitchenTicketItemDto[];
  readonly createdAt: string;
}

export interface KitchenQueueDto {
  readonly queue: KitchenQueueItemDto[];
}

export interface KitchenActivityEventDto {
  readonly id: string;
  readonly type: string;
  readonly message: string;
  readonly severity: string;
  readonly stationId?: string;
  readonly timestamp: string;
}

export interface KitchenEventsHistoryDto {
  readonly events: KitchenActivityEventDto[];
}
