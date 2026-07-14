import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  BellOff,
  CheckCheck,
  Settings,
  Lightbulb,
} from 'lucide-angular';

import { NotificationsFacade } from '../../facade/notifications.facade';
import { SettingsFacade } from '../../../settings/facade/settings.facade';
import { NotificationPreferences } from '../../../settings/models/settings.model';
import { NotificationItemComponent } from '../../components/notification-item/notification-item';
import { NotificationFilterComponent } from '../../components/notification-filter/notification-filter';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    NotificationItemComponent,
    NotificationFilterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notifications-page.html',
  styleUrls: ['./notifications-page.css'],
})
export class NotificationsPageComponent implements OnInit {
  protected readonly facade = inject(NotificationsFacade);
  protected readonly settingsFacade = inject(SettingsFacade);

  protected readonly BellOffIcon  = BellOff;
  protected readonly ReadAllIcon  = CheckCheck;
  protected readonly SettingsIcon = Settings;
  protected readonly TipIcon      = Lightbulb;

  protected readonly deliveryRows: {
    readonly label: string;
    readonly key: keyof Pick<NotificationPreferences, 'emailDigests' | 'smsCritical' | 'pushEnabled'>;
  }[] = [
    { label: 'Email Digests',        key: 'emailDigests' },
    { label: 'SMS Critical Alerts',  key: 'smsCritical' },
    { label: 'Push Notifications',   key: 'pushEnabled' },
  ];

  ngOnInit(): void {
    this.facade.initialize();
  }

  protected toggleDelivery(key: 'emailDigests' | 'smsCritical' | 'pushEnabled'): void {
    const current = this.settingsFacade.settings().notifications[key];
    this.settingsFacade.updateNotifications({ [key]: !current });
  }
}
