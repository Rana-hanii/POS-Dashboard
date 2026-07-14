export type AppTheme   = 'light' | 'dark' | 'system';
export type AppDensity = 'comfortable' | 'compact';

export interface NotificationPreferences {
  readonly enabled: boolean;
  readonly soundEnabled: boolean;
  readonly showInfo: boolean;
  readonly showWarning: boolean;
  readonly showError: boolean;
  readonly showSuccess: boolean;
  readonly emailDigests: boolean;
  readonly smsCritical: boolean;
  readonly pushEnabled: boolean;
}

export interface AppSettings {
  readonly theme: AppTheme;
  readonly density: AppDensity;
  readonly notifications: NotificationPreferences;
  readonly pollingIntervalSeconds: number;
  readonly language: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme:   'system',
  density: 'comfortable',
  notifications: {
    enabled:      true,
    soundEnabled: false,
    showInfo:     true,
    showWarning:  true,
    showError:    true,
    showSuccess:  true,
    emailDigests: true,
    smsCritical:  true,
    pushEnabled:  false,
  },
  pollingIntervalSeconds: 30,
  language: 'en',
};

export const SETTINGS_LS_KEY = 'sahm_settings';
