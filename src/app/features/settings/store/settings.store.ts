import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { IS_BROWSER } from '../../../core/providers/app.tokens';

import {
  AppSettings,
  AppTheme,
  AppDensity,
  DEFAULT_SETTINGS,
  NotificationPreferences,
  SETTINGS_LS_KEY,
} from '../models/settings.model';

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly isBrowser = inject(IS_BROWSER);
  private readonly doc       = inject(DOCUMENT);

  private readonly _settings = signal<AppSettings>(this.loadFromStorage());
  private mediaQuery: MediaQueryList | null = null;
  private mediaHandler: ((e: MediaQueryListEvent) => void) | null = null;

  readonly settings = this._settings.asReadonly();

  constructor() {
    effect(() => {
      const settings = this._settings();
      untracked(() => {
        if (this.isBrowser) {
          try {
            localStorage.setItem(SETTINGS_LS_KEY, JSON.stringify(settings));
          } catch { /* storage quota or SSR */ }
        }
        this.applyTheme(settings.theme);
        this.applyDensity(settings.density);
      });
    });
  }

  updateTheme(theme: AppTheme): void {
    this._settings.update(s => ({ ...s, theme }));
  }

  updateDensity(density: AppDensity): void {
    this._settings.update(s => ({ ...s, density }));
  }

  updateNotifications(patch: Partial<NotificationPreferences>): void {
    this._settings.update(s => ({
      ...s,
      notifications: { ...s.notifications, ...patch },
    }));
  }

  updatePollingInterval(pollingIntervalSeconds: number): void {
    this._settings.update(s => ({ ...s, pollingIntervalSeconds }));
  }

  updateLanguage(language: string): void {
    this._settings.update(s => ({ ...s, language }));
  }

  resetDefaults(): void {
    this._settings.set({ ...DEFAULT_SETTINGS });
  }

  private loadFromStorage(): AppSettings {
    if (!this.isBrowser) return DEFAULT_SETTINGS;
    try {
      const raw = localStorage.getItem(SETTINGS_LS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(parsed.notifications ?? {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  private applyTheme(theme: AppTheme): void {
    if (!this.isBrowser) return;
    const root = this.doc.documentElement;
    root.classList.remove('theme-light', 'theme-dark');

    this.detachSystemListener();

    if (theme === 'system') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const applySystem = (): void => {
        root.classList.remove('theme-light', 'theme-dark');
        root.classList.add(this.mediaQuery!.matches ? 'theme-dark' : 'theme-light');
      };
      applySystem();
      this.mediaHandler = () => applySystem();
      this.mediaQuery.addEventListener('change', this.mediaHandler);
    } else {
      root.classList.add(`theme-${theme}`);
    }
  }

  private applyDensity(density: AppDensity): void {
    if (!this.isBrowser) return;
    this.doc.documentElement.setAttribute('data-density', density);
  }

  private detachSystemListener(): void {
    if (this.mediaQuery && this.mediaHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaHandler);
    }
    this.mediaQuery = null;
    this.mediaHandler = null;
  }
}
