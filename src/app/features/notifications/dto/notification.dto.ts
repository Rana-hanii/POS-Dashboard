import { NotificationType } from '../models/notification.model';

export interface NotificationDto {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly type: NotificationType;
  readonly createdAt: string;
  readonly read: boolean;
  readonly archived?: boolean;
  readonly actionLabel?: string;
  readonly actionRoute?: string;
}
