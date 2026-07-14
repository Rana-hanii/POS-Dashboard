export type NotificationType   = 'info' | 'warning' | 'error' | 'success';
export type NotificationFilter = 'all' | NotificationType;

export interface Notification {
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

export interface NotificationTypeCounts {
  readonly error: number;
  readonly warning: number;
  readonly success: number;
  readonly info: number;
}

export interface NotificationGroups {
  readonly today: Notification[];
  readonly earlier: Notification[];
  readonly todayUnread: number;
}
