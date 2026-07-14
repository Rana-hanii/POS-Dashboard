import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { LucideAngularModule, X, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-angular';

import { ToastService } from '../../services/toast.service';
import { NotificationsService } from '../../../../features/notifications/services/notifications.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-container.html',
  styleUrls: ['./toast-container.css'],
})
export class ToastContainerComponent implements OnInit {
  protected readonly toastService = inject(ToastService);
  private readonly notifService   = inject(NotificationsService);

  protected readonly CloseIcon   = X;
  protected readonly SuccessIcon = CheckCircle2;
  protected readonly WarnIcon    = AlertTriangle;
  protected readonly ErrorIcon   = XCircle;
  protected readonly InfoIcon    = Info;

  ngOnInit(): void {
    // Wire toast into notification service after DI resolves
    this.notifService.registerToast({
      show: (title, body, type) => this.toastService.show(title, body, type as 'info' | 'warning' | 'error' | 'success'),
    });
  }

  protected iconFor(type: string) {
    switch (type) {
      case 'success': return this.SuccessIcon;
      case 'warning': return this.WarnIcon;
      case 'error':   return this.ErrorIcon;
      default:        return this.InfoIcon;
    }
  }
}
