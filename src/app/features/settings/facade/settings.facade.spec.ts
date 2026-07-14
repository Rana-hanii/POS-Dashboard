import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { vi } from 'vitest';
import { SettingsFacade } from './settings.facade';
import { SettingsStore } from '../store/settings.store';
import { IS_BROWSER } from '../../../core/providers/app.tokens';
import { DEFAULT_SETTINGS } from '../models/settings.model';

describe('SettingsFacade', () => {
  let facade: SettingsFacade;
  let store: SettingsStore;

  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});

    TestBed.configureTestingModule({
      providers: [
        { provide: IS_BROWSER, useValue: true },
        {
          provide: DOCUMENT,
          useValue: {
            documentElement: {
              classList:    { remove: vi.fn(), add: vi.fn() },
              setAttribute: vi.fn(),
            },
          },
        },
      ],
    });

    facade = TestBed.inject(SettingsFacade);
    store  = TestBed.inject(SettingsStore);
  });

  afterEach(() => vi.restoreAllMocks());

  // ── settings signal ────────────────────────────────────────────────────────

  it('settings should reflect DEFAULT_SETTINGS initially', () => {
    expect(facade.settings()).toEqual(DEFAULT_SETTINGS);
  });

  // ── updateTheme ────────────────────────────────────────────────────────────

  it('updateTheme should change theme', () => {
    facade.updateTheme('dark');
    expect(facade.settings().theme).toBe('dark');
  });

  it('updateTheme should call store.updateTheme', () => {
    facade.updateTheme('light');
    expect(store.settings().theme).toBe('light');
  });

  // ── updateDensity ─────────────────────────────────────────────────────────

  it('updateDensity should change density', () => {
    facade.updateDensity('compact');
    expect(facade.settings().density).toBe('compact');
  });

  // ── updateNotifications ───────────────────────────────────────────────────

  it('updateNotifications should merge into notification settings', () => {
    facade.updateNotifications({ enabled: false, soundEnabled: true });
    expect(facade.settings().notifications.enabled).toBe(false);
    expect(facade.settings().notifications.soundEnabled).toBe(true);
    // Other fields unchanged
    expect(facade.settings().notifications.showInfo).toBe(DEFAULT_SETTINGS.notifications.showInfo);
  });

  // ── updatePollingInterval ─────────────────────────────────────────────────

  it('updatePollingInterval should change pollingIntervalSeconds', () => {
    facade.updatePollingInterval(120);
    expect(facade.settings().pollingIntervalSeconds).toBe(120);
  });

  // ── updateLanguage ────────────────────────────────────────────────────────

  it('updateLanguage should change language', () => {
    facade.updateLanguage('fr');
    expect(facade.settings().language).toBe('fr');
  });

  // ── resetDefaults ─────────────────────────────────────────────────────────

  it('resetDefaults should restore all default settings', () => {
    facade.updateTheme('dark');
    facade.updateDensity('compact');
    facade.updatePollingInterval(300);
    facade.resetDefaults();
    expect(facade.settings()).toEqual(DEFAULT_SETTINGS);
  });

  it('resetDefaults should not throw even with multiple prior changes', () => {
    facade.updateTheme('light');
    facade.updateNotifications({ enabled: false });
    facade.updateLanguage('ar');
    expect(() => facade.resetDefaults()).not.toThrow();
    expect(facade.settings()).toEqual(DEFAULT_SETTINGS);
  });
});
