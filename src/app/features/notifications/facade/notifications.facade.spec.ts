import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Subject } from 'rxjs';
import { vi } from 'vitest';
import { NotificationsFacade } from './notifications.facade';
import { NotificationsStore } from '../store/notifications.store';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { FakeWebSocketService } from '../../../core/mock/fake-websocket.service';
import type { Notification } from '../models/notification.model';

const makeNotif = (id = 'n1'): Notification => ({
  id, title: 'T', body: 'B', type: 'info',
  createdAt: new Date().toISOString(), read: false, archived: false,
});

describe('NotificationsFacade', () => {
  let facade: NotificationsFacade;
  let store: NotificationsStore;
  let repoSpy: {
    getAll: ReturnType<typeof vi.fn>;
    markRead: ReturnType<typeof vi.fn>;
    markAllRead: ReturnType<typeof vi.fn>;
    archive: ReturnType<typeof vi.fn>;
    clearAll: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    repoSpy = {
      getAll:      vi.fn().mockReturnValue(of([makeNotif('n1'), makeNotif('n2')])),
      markRead:    vi.fn().mockReturnValue(of(makeNotif())),
      markAllRead: vi.fn().mockReturnValue(of({ success: true })),
      archive:     vi.fn().mockReturnValue(of({ success: true })),
      clearAll:    vi.fn().mockReturnValue(of({ success: true })),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationsRepository, useValue: repoSpy },
        { provide: FakeWebSocketService,    useValue: { events$: new Subject() } },
      ],
    });

    facade = TestBed.inject(NotificationsFacade);
    store  = TestBed.inject(NotificationsStore);
  });

  // ── Signals delegation ─────────────────────────────────────────────────────

  it('unreadCount should reflect store.unreadCount', () => {
    store.setNotifications([makeNotif('n1'), makeNotif('n2')]);
    expect(facade.unreadCount()).toBe(2);
  });

  it('filteredNotifications should reflect store.filteredNotifications', () => {
    store.setNotifications([makeNotif('n1')]);
    expect(facade.filteredNotifications().length).toBe(1);
  });

  it('filter should reflect store.filter', () => {
    store.setFilter('error');
    expect(facade.filter()).toBe('error');
  });

  // ── setFilter delegation ───────────────────────────────────────────────────

  it('setFilter should update store filter', () => {
    facade.setFilter('warning');
    expect(store.filter()).toBe('warning');
  });

  // ── markRead delegation ────────────────────────────────────────────────────

  it('markRead should mark notification as read in store', () => {
    store.setNotifications([makeNotif('n1')]);
    facade.markRead('n1');
    expect(store.notifications()[0].read).toBe(true);
  });

  // ── markAllRead delegation ────────────────────────────────────────────────

  it('markAllRead should mark all read in store', () => {
    store.setNotifications([makeNotif('n1'), makeNotif('n2')]);
    facade.markAllRead();
    expect(store.notifications().every(n => n.read)).toBe(true);
  });

  // ── archive delegation ─────────────────────────────────────────────────────

  it('archive should archive notification in store', () => {
    store.setNotifications([makeNotif('n1')]);
    facade.archive('n1');
    expect(store.notifications()[0].archived).toBe(true);
  });

  // ── clearAll delegation ────────────────────────────────────────────────────

  it('clearAll should empty store', () => {
    store.setNotifications([makeNotif('n1'), makeNotif('n2')]);
    facade.clearAll();
    expect(store.notifications()).toEqual([]);
  });

  // ── initialize delegation ──────────────────────────────────────────────────

  it('initialize should load notifications', () => {
    facade.initialize();
    expect(repoSpy.getAll).toHaveBeenCalledTimes(1);
  });
});
