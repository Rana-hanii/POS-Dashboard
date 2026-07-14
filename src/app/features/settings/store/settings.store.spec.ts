import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { vi } from 'vitest';
import { SettingsStore } from './settings.store';
import { IS_BROWSER } from '../../../core/providers/app.tokens';
import { DEFAULT_SETTINGS, SETTINGS_LS_KEY } from '../models/settings.model';

describe('SettingsStore', () => {
  let store: SettingsStore;
  let mockLocalStorage: Record<string, string>;

  beforeEach(() => {
    mockLocalStorage = {};

    // Provide IS_BROWSER=true to simulate browser environment
    TestBed.configureTestingModule({
      providers: [
        { provide: IS_BROWSER, useValue: true },
        {
          provide: DOCUMENT,
          useValue: {
            documentElement: {
              classList:       { remove: () => {}, add: () => {} },
              setAttribute:    () => {},
            },
          },
        },
      ],
    });

    // Stub localStorage for isolated tests
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
      (key: string) => mockLocalStorage[key] ?? null,
    );
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      (key: string, value: string) => { mockLocalStorage[key] = value; },
    );
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(
      (key: string) => { delete mockLocalStorage[key]; },
    );

    store = TestBed.inject(SettingsStore);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── Default state ──────────────────────────────────────────────────────────

  it('should load DEFAULT_SETTINGS when localStorage is empty', () => {
    expect(store.settings()).toEqual(DEFAULT_SETTINGS);
  });

  it('should have default theme=system', () => {
    expect(store.settings().theme).toBe('system');
  });

  it('should have default density=comfortable', () => {
    expect(store.settings().density).toBe('comfortable');
  });

  it('should have notifications enabled by default', () => {
    expect(store.settings().notifications.enabled).toBe(true);
  });

  it('should have default pollingIntervalSeconds=30', () => {
    expect(store.settings().pollingIntervalSeconds).toBe(30);
  });

  // ── updateTheme ────────────────────────────────────────────────────────────

  it('updateTheme should change the theme setting', () => {
    store.updateTheme('dark');
    expect(store.settings().theme).toBe('dark');
  });

  it('updateTheme should not affect other settings', () => {
    store.updateTheme('light');
    expect(store.settings().density).toBe(DEFAULT_SETTINGS.density);
    expect(store.settings().notifications).toEqual(DEFAULT_SETTINGS.notifications);
  });

  // ── updateDensity ─────────────────────────────────────────────────────────

  it('updateDensity should change density', () => {
    store.updateDensity('compact');
    expect(store.settings().density).toBe('compact');
    store.updateDensity('comfortable');
    expect(store.settings().density).toBe('comfortable');
  });

  // ── updateNotifications ───────────────────────────────────────────────────

  it('updateNotifications should merge partial update', () => {
    store.updateNotifications({ enabled: false });
    expect(store.settings().notifications.enabled).toBe(false);
    // Other fields preserved
    expect(store.settings().notifications.showInfo).toBe(DEFAULT_SETTINGS.notifications.showInfo);
  });

  it('updateNotifications with multiple fields', () => {
    store.updateNotifications({ soundEnabled: true, showError: false });
    expect(store.settings().notifications.soundEnabled).toBe(true);
    expect(store.settings().notifications.showError).toBe(false);
  });

  // ── updatePollingInterval ────────────────────────────────────────────────

  it('updatePollingInterval should change pollingIntervalSeconds', () => {
    store.updatePollingInterval(60);
    expect(store.settings().pollingIntervalSeconds).toBe(60);
  });

  // ── updateLanguage ─────────────────────────────────────────────────────────

  it('updateLanguage should change language', () => {
    store.updateLanguage('ar');
    expect(store.settings().language).toBe('ar');
  });

  // ── resetDefaults ────────────────────────────────────────────────────────

  it('resetDefaults should restore DEFAULT_SETTINGS', () => {
    store.updateTheme('dark');
    store.updateDensity('compact');
    store.updatePollingInterval(120);
    store.resetDefaults();
    expect(store.settings()).toEqual(DEFAULT_SETTINGS);
  });

  // ── localStorage persistence ───────────────────────────────────────────────

  it('should persist settings to localStorage on change', () => {
    store.updateTheme('dark');
    // After effect runs, localStorage should be updated
    TestBed.flushEffects();
    const saved = mockLocalStorage[SETTINGS_LS_KEY];
    expect(saved).toBeDefined();
    const parsed = JSON.parse(saved!);
    expect(parsed.theme).toBe('dark');
  });

  it('should load persisted settings from localStorage', () => {
    const persisted = { ...DEFAULT_SETTINGS, theme: 'dark' as const, pollingIntervalSeconds: 120 };
    mockLocalStorage[SETTINGS_LS_KEY] = JSON.stringify(persisted);

    // Recreate the store within an injection context so its constructor-time
    // localStorage read picks up the persisted value above.
    const freshStore = TestBed.runInInjectionContext(() => new SettingsStore());
    expect(freshStore).toBeTruthy();
    expect(freshStore.settings().theme).toBe('dark');
    expect(freshStore.settings().pollingIntervalSeconds).toBe(120);
  });
});
