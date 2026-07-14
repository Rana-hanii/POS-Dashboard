import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Info,
  AlertTriangle,
  PackageX,
  CheckCircle2,
  Cloud,
  FileCheck,
  Clock,
} from 'lucide-angular';

import { Notification, NotificationType } from '../../models/notification.model';
import { formatRelativeNotificationTime } from '../../utils/notification-date.util';

@Component({
  selector: 'app-notification-item',
  standalone: true,
  imports: [LucideAngularModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-item.html',
  styleUrls: ['./notification-item.css'],
})
export class NotificationItemComponent {
  readonly notification = input.required<Notification>();

  readonly dismiss = output<string>();

  protected readonly InfoIcon    = Info;
  protected readonly WarnIcon    = AlertTriangle;
  protected readonly ErrorIcon   = PackageX;
  protected readonly SuccessIcon = CheckCircle2;
  protected readonly CloudIcon   = Cloud;
  protected readonly FileIcon    = FileCheck;
  protected readonly ClockIcon   = Clock;

  protected iconFor(notif: Notification) {
    const title = notif.title.toLowerCase();
    if (title.includes('backup') || title.includes('cloud')) return this.CloudIcon;
    if (title.includes('shift') || title.includes('report')) return this.FileIcon;
    if (title.includes('late') || title.includes('waiting')) return this.ClockIcon;
    switch (notif.type) {
      case 'success': return this.SuccessIcon;
      case 'warning': return this.WarnIcon;
      case 'error':   return this.ErrorIcon;
      default:        return this.InfoIcon;
    }
  }

  protected typeLabel(type: NotificationType): string {
    switch (type) {
      case 'error':   return 'Critical';
      case 'warning': return 'Warning';
      case 'success': return 'Success';
      default:        return 'Info';
    }
  }

  protected formatTime(iso: string): string {
    return formatRelativeNotificationTime(iso);
  }
}
