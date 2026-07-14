import { inject, Injectable, Signal } from '@angular/core';

import { AppSettings, AppTheme, AppDensity, NotificationPreferences } from '../models/settings.model';
import { SettingsStore } from '../store/settings.store';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  private readonly store = inject(SettingsStore);

  readonly settings: Signal<AppSettings> = this.store.settings;

  updateTheme(theme: AppTheme): void                              { this.store.updateTheme(theme); }
  updateDensity(density: AppDensity): void                        { this.store.updateDensity(density); }
  updateNotifications(patch: Partial<NotificationPreferences>): void { this.store.updateNotifications(patch); }
  updatePollingInterval(seconds: number): void                    { this.store.updatePollingInterval(seconds); }
  updateLanguage(language: string): void                          { this.store.updateLanguage(language); }
  resetDefaults(): void                                           { this.store.resetDefaults(); }
}
