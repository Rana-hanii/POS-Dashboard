import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Subject } from 'rxjs';
import { vi } from 'vitest';
import { NotificationsService } from './notifications.service';
import { NotificationsStore } from '../store/notifications.store';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { FakeWebSocketService, NotificationNewEvent, OrderEvent } from '../../../core/mock/fake-websocket.service';
import { Notification } from '../models/notification.model';

// ── Mocks ──────────────────────────────────────────────────────────────────────

const makeNotif = (id = 'n1'): Notification => ({
  id,
  title:     'Test',
  body:      'Test body',
  type:      'info',
  createdAt: new Date().toISOString(),
  read:      false,
  archived:  false,
});

const mockNotifications: Notification[] = [makeNotif('n1'), makeNotif('n2')];

describe('NotificationsService', () => {
  let service: NotificationsService;
  let store: NotificationsStore;
  let repoSpy: {
    getAll: ReturnType<typeof vi.fn>;
    getCachedAll: ReturnType<typeof vi.fn>;
    markRead: ReturnType<typeof vi.fn>;
    markAllRead: ReturnType<typeof vi.fn>;
    archive: ReturnType<typeof vi.fn>;
    clearAll: ReturnType<typeof vi.fn>;
  };
  let wsSubject: Subject<OrderEvent>;

  beforeEach(() => {
    wsSubject = new Subject<OrderEvent>();

    repoSpy = {
      getAll:       vi.fn().mockReturnValue(of(mockNotifications)),
      getCachedAll: vi.fn().mockReturnValue(of(null)),
      markRead:     vi.fn().mockReturnValue(of(makeNotif())),
      markAllRead:  vi.fn().mockReturnValue(of({ success: true })),
      archive:      vi.fn().mockReturnValue(of({ success: true })),
      clearAll:     vi.fn().mockReturnValue(of({ success: true })),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationsRepository, useValue: repoSpy },
        {
          provide: FakeWebSocketService,
          useValue: { events$: wsSubject.asObservable() },
        },
      ],
    });

    service = TestBed.inject(NotificationsService);
    store   = TestBed.inject(NotificationsStore);
  });

  // ── initialize ─────────────────────────────────────────────────────────────

  it('initialize should load notifications from repository', () => {
    service.initialize();
    expect(repoSpy.getAll).toHaveBeenCalledTimes(1);
  });

  it('initialize should populate the store', () => {
    service.initialize();
    expect(store.notifications().length).toBe(2);
  });

  it('initialize should clear loading state after success', () => {
    service.initialize();
    expect(store.isLoading()).toBe(false);
  });

  it('initialize should set error state when repo fails and no cache is available', () => {
    repoSpy.getAll.mockReturnValue(throwError(() => new Error('Network error')));
    service.initialize();
    expect(store.hasError()).toBe(true);
    expect(store.isLoading()).toBe(false);
  });

  it('initialize should fall back to cached notifications when the live request fails', () => {
    repoSpy.getAll.mockReturnValue(throwError(() => new Error('Network error')));
    repoSpy.getCachedAll.mockReturnValue(of(mockNotifications));
    service.initialize();
    expect(store.notifications().length).toBe(2);
    expect(store.hasError()).toBe(false);
  });

  // ── markRead ───────────────────────────────────────────────────────────────

  it('markRead should update store immediately (optimistic)', () => {
    store.setNotifications([makeNotif('n1')]);
    service.markRead('n1');
    expect(store.notifications()[0].read).toBe(true);
  });

  it('markRead should call repository', () => {
    store.setNotifications([makeNotif('n1')]);
    service.markRead('n1');
    expect(repoSpy.markRead).toHaveBeenCalledWith('n1');
  });

  // ── markAllRead ────────────────────────────────────────────────────────────

  it('markAllRead should mark all in store as read', () => {
    store.setNotifications([makeNotif('n1'), makeNotif('n2')]);
    service.markAllRead();
    expect(store.notifications().every(n => n.read)).toBe(true);
  });

  it('markAllRead should call repository', () => {
    service.markAllRead();
    expect(repoSpy.markAllRead).toHaveBeenCalledTimes(1);
  });

  // ── archive ────────────────────────────────────────────────────────────────

  it('archive should update store immediately', () => {
    store.setNotifications([makeNotif('n1')]);
    service.archive('n1');
    expect(store.notifications()[0].archived).toBe(true);
  });

  it('archive should call repository', () => {
    store.setNotifications([makeNotif('n1')]);
    service.archive('n1');
    expect(repoSpy.archive).toHaveBeenCalledWith('n1');
  });

  // ── clearAll ───────────────────────────────────────────────────────────────

  it('clearAll should empty store', () => {
    store.setNotifications([makeNotif('n1'), makeNotif('n2')]);
    service.clearAll();
    expect(store.notifications()).toEqual([]);
  });

  it('clearAll should call repository', () => {
    service.clearAll();
    expect(repoSpy.clearAll).toHaveBeenCalledTimes(1);
  });

  // ── WS subscription ────────────────────────────────────────────────────────

  it('should prepend notification to store when WS emits notification.new', () => {
    service.initialize();
    const wsEvent: NotificationNewEvent = {
      type: 'notification.new',
      notification: {
        id:    'ws-1',
        title: 'WS Alert',
        body:  'From WS',
        type:  'warning',
      },
      timestamp: new Date().toISOString(),
    };

    wsSubject.next(wsEvent);

    const notifications = store.notifications();
    expect(notifications[0].id).toBe('ws-1');
    expect(notifications[0].title).toBe('WS Alert');
    expect(notifications[0].read).toBe(false);
  });

  it('should ignore non-notification WS events', () => {
    service.initialize();
    const initialCount = store.notifications().length;

    // Emit an order event (not a notification)
    wsSubject.next({
      type:           'order.status_changed',
      orderId:        'o1',
      orderNumber:    1,
      previousStatus: 'new',
      newStatus:      'in-progress',
      tableNumber:    'T1',
      updatedAt:      new Date().toISOString(),
    });

    expect(store.notifications().length).toBe(initialCount);
  });

  // ── registerToast ─────────────────────────────────────────────────────────

  it('registerToast should call show on new WS notification', () => {
    const mockToast = { show: vi.fn() };
    service.registerToast(mockToast);
    service.initialize();

    wsSubject.next({
      type:         'notification.new',
      notification: { id: 'ws-t', title: 'Toast Test', body: 'body', type: 'success' },
      timestamp:    new Date().toISOString(),
    });

    expect(mockToast.show).toHaveBeenCalledWith('Toast Test', 'body', 'success');
  });
});
