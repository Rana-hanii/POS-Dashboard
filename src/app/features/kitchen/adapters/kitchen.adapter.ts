/**
 * kitchen.adapter.ts — pure DTO → domain model mapping functions.
 * All functions are stateless and side-effect-free.
 */

import {
  KitchenActivityEventDto,
  KitchenOverviewDto,
  KitchenQueueItemDto,
  KitchenStationDto,
  KitchenTicketItemDto,
} from '../dto/kitchen.dto';

import {
  KitchenActivityEvent,
  KitchenEventSeverity,
  KitchenEventType,
  KitchenOrderType,
  KitchenOverallStatus,
  KitchenOverview,
  KitchenQueueItem,
  KitchenStation,
  KitchenStationId,
  KitchenStationStatus,
  KitchenTicketItem,
} from '../models/kitchen.model';


// ── Helpers ────────────────────────────────────────────────────────────────────

function asStationId(raw: string): KitchenStationId {
  const valid: KitchenStationId[] = ['grill', 'fryer', 'pizza', 'salad', 'drinks', 'desserts'];
  return valid.includes(raw as KitchenStationId) ? (raw as KitchenStationId) : 'grill';
}

function asStationStatus(raw: string): KitchenStationStatus {
  const valid: KitchenStationStatus[] = ['idle', 'busy', 'overloaded', 'offline', 'maintenance'];
  return valid.includes(raw as KitchenStationStatus) ? (raw as KitchenStationStatus) : 'busy';
}

function asOverallStatus(raw: string): KitchenOverallStatus {
  const valid: KitchenOverallStatus[] = ['normal', 'busy', 'critical', 'offline'];
  return valid.includes(raw as KitchenOverallStatus) ? (raw as KitchenOverallStatus) : 'normal';
}

function asSeverity(raw: string): KitchenEventSeverity {
  const valid: KitchenEventSeverity[] = ['info', 'warning', 'critical', 'success'];
  return valid.includes(raw as KitchenEventSeverity) ? (raw as KitchenEventSeverity) : 'info';
}

// ── Public adapters ────────────────────────────────────────────────────────────

export function adaptStation(dto: KitchenStationDto): KitchenStation {
  return {
    id:                  asStationId(dto.id),
    name:                dto.name,
    capacity:            dto.capacity,
    currentLoad:         dto.currentLoad,
    utilizationPercent:  dto.utilizationPercent,
    status:              asStationStatus(dto.status),
    avgPrepTimeMinutes:  dto.avgPrepTimeMinutes,
    completedToday:      dto.completedToday,
    activeOrderIds:      dto.activeOrderIds ?? [],
  };
}

export function adaptOverview(dto: KitchenOverviewDto): KitchenOverview {
  return {
    status:               asOverallStatus(dto.status),
    loadPercent:          dto.loadPercent,
    activeChefs:          dto.activeChefs,
    activeOrders:         dto.activeOrders,
    delayedOrders:        dto.delayedOrders,
    avgPrepTimeMinutes:   dto.avgPrepTimeMinutes,
    efficiency:           dto.efficiency,
    throughputPerHour:    dto.throughputPerHour,
    stations:             dto.stations.map(adaptStation),
    updatedAt:            dto.updatedAt,
  };
}

function adaptTicketItem(dto: KitchenTicketItemDto): KitchenTicketItem {
  return {
    id:        dto.id,
    name:      dto.name,
    quantity:  dto.quantity,
    notes:     dto.notes,
    completed: dto.completed ?? false,
  };
}

export function adaptQueueItem(dto: KitchenQueueItemDto): KitchenQueueItem {
  const validTypes: KitchenOrderType[] = ['dine-in', 'takeaway', 'delivery'];
  return {
    orderId:               dto.orderId,
    orderNumber:           dto.orderNumber,
    priority:              (dto.priority as KitchenQueueItem['priority']) ?? 'normal',
    stationId:             asStationId(dto.stationId),
    estimatedCompletionAt: dto.estimatedCompletionAt,
    waitingMinutes:        dto.waitingMinutes,
    hasDelay:              dto.hasDelay ?? false,
    delayMinutes:          dto.delayMinutes ?? 0,
    tableNumber:           dto.tableNumber ?? '',
    customerName:          dto.customerName ?? '',
    orderType:             validTypes.includes(dto.orderType as KitchenOrderType)
                             ? (dto.orderType as KitchenOrderType)
                             : 'dine-in',
    items:                 (dto.items ?? []).map(adaptTicketItem),
    createdAt:             dto.createdAt ?? new Date().toISOString(),
  };
}

export function adaptActivityEvent(dto: KitchenActivityEventDto): KitchenActivityEvent {
  return {
    id:        dto.id,
    type:      dto.type as KitchenEventType,
    message:   dto.message,
    severity:  asSeverity(dto.severity),
    stationId: dto.stationId ? asStationId(dto.stationId) : undefined,
    timestamp: dto.timestamp,
  };
}
