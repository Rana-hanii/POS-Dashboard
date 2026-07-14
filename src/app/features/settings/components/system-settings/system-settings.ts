import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { SettingsFacade } from '../../facade/settings.facade';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './system-settings.html',
  styleUrls: ['./system-settings.css'],
})
export class SystemSettingsComponent {
  protected readonly facade = inject(SettingsFacade);

  protected readonly POLLING_OPTIONS = [15, 30, 60, 120, 300];

  protected readonly LANGUAGES = [
    { label: 'English', value: 'en' },
    { label: 'Arabic',  value: 'ar' },
    { label: 'French',  value: 'fr' },
  ];

  protected onPollingChange(event: Event): void {
    const val = parseInt((event.target as HTMLSelectElement).value, 10);
    if (!isNaN(val)) this.facade.updatePollingInterval(val);
  }

  protected onLanguageChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.facade.updateLanguage(val);
  }
}
