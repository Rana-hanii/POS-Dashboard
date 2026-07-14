import { Notification } from '../models/notification.model';
import { NotificationDto } from '../dto/notification.dto';

export function adaptNotification(dto: NotificationDto): Notification {
  return {
    id:          dto.id,
    title:       dto.title,
    body:        dto.body,
    type:        dto.type,
    createdAt:   dto.createdAt,
    read:        dto.read,
    archived:    dto.archived ?? false,
    actionLabel: dto.actionLabel,
    actionRoute: dto.actionRoute,
  };
}

export function adaptNotifications(dtos: NotificationDto[]): Notification[] {
  return dtos.map(adaptNotification);
}
