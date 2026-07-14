import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideAngularModule, RotateCcw } from 'lucide-angular';

import { SettingsFacade } from '../../facade/settings.facade';
import { AppearanceSettingsComponent } from '../../components/appearance-settings/appearance-settings';
import { NotificationSettingsComponent } from '../../components/notification-settings/notification-settings';
import { SystemSettingsComponent } from '../../components/system-settings/system-settings';
import { SyncSettingsComponent } from '../../components/sync-settings/sync-settings';
import { ToastService } from '../../../../shared/ui/services/toast.service';

type SettingsTab = 'appearance' | 'notifications' | 'system' | 'sync';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    LucideAngularModule,
    AppearanceSettingsComponent,
    NotificationSettingsComponent,
    SystemSettingsComponent,
    SyncSettingsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings-page.html',
  styleUrls: ['./settings-page.css'],
})
export class SettingsPageComponent {
  protected readonly facade = inject(SettingsFacade);
  private readonly toast = inject(ToastService);

  protected readonly ResetIcon = RotateCcw;

  protected readonly activeTab = signal<SettingsTab>('appearance');

  protected readonly TABS: { label: string; value: SettingsTab }[] = [
    { label: 'Appearance',     value: 'appearance' },
    { label: 'Notifications',  value: 'notifications' },
    { label: 'System',         value: 'system' },
    { label: 'Sync',           value: 'sync' },
  ];

  protected resetDefaults(): void {
    this.facade.resetDefaults();
    this.toast.show('Defaults restored', 'Theme, density, and preferences reset.', 'success');
  }

  protected setTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }
}
