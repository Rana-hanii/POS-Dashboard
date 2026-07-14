import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { SettingsFacade } from '../../facade/settings.facade';

interface ToggleRow {
  readonly label: string;
  readonly desc:  string;
  readonly key: keyof import('../../models/settings.model').NotificationPreferences;
}

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-settings.html',
  styleUrls: ['./notification-settings.css'],
})
export class NotificationSettingsComponent {
  protected readonly facade = inject(SettingsFacade);

  protected readonly TYPE_ROWS: ToggleRow[] = [
    { label: 'Info',    desc: 'General informational messages',   key: 'showInfo' },
    { label: 'Warning', desc: 'Alerts that require attention',    key: 'showWarning' },
    { label: 'Error',   desc: 'Critical errors and failures',     key: 'showError' },
    { label: 'Success', desc: 'Confirmations of completed tasks', key: 'showSuccess' },
  ];

  protected toggle(key: keyof import('../../models/settings.model').NotificationPreferences): void {
    const current = this.facade.settings().notifications[key] as boolean;
    this.facade.updateNotifications({ [key]: !current });
  }
}
