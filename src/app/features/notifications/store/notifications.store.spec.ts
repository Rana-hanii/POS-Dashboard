import { TestBed } from '@angular/core/testing';
import { NotificationsStore } from './notifications.store';
import { Notification } from '../models/notification.model';

const makeNotif = (overrides: Partial<Notification> = {}): Notification => ({
  id:        'n1',
  title:     'Test',
  body:      'Test body',
  type:      'info',
  createdAt: new Date().toISOString(),
  read:      false,
  archived:  false,
  ...overrides,
});

const NOTIFS: Notification[] = [
  makeNotif({ id: 'n1', read: false,  type: 'info',    archived: false }),
  makeNotif({ id: 'n2', read: true,   type: 'success', archived: false }),
  makeNotif({ id: 'n3', read: false,  type: 'error',   archived: false }),
  makeNotif({ id: 'n4', read: false,  type: 'warning', archived: false }),
  makeNotif({ id: 'n5', read: false,  type: 'info',    archived: true  }),
];

describe('NotificationsStore', () => {
  let store: NotificationsStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(NotificationsStore);
  });

  it('should start with empty notifications', () => {
    expect(store.notifications()).toEqual([]);
  });

  it('should start with filter=all', () => {
    expect(store.filter()).toBe('all');
  });

  it('should start with unreadCount=0', () => {
    expect(store.unreadCount()).toBe(0);
  });

  it('setNotifications should replace the list', () => {
    store.setNotifications(NOTIFS);
    expect(store.notifications()).toEqual(NOTIFS);
  });

  it('unreadCount should count non-read, non-archived items', () => {
    store.setNotifications(NOTIFS);
    expect(store.unreadCount()).toBe(3);
  });

  it('unreadCount should exclude archived notifications', () => {
    store.setNotifications([makeNotif({ id: 'a', read: false, archived: true })]);
    expect(store.unreadCount()).toBe(0);
  });

  it('filter=all should exclude archived', () => {
    store.setNotifications(NOTIFS);
    store.setFilter('all');
    const result = store.filteredNotifications();
    expect(result.some(n => n.id === 'n5')).toBe(false);
    expect(result.length).toBe(4);
  });

  it('filter=error should return only error notifications', () => {
    store.setNotifications(NOTIFS);
    store.setFilter('error');
    const result = store.filteredNotifications();
    expect(result.every(n => n.type === 'error')).toBe(true);
    expect(result.length).toBe(1);
  });

  it('filter=warning should return only warning notifications', () => {
    store.setNotifications(NOTIFS);
    store.setFilter('warning');
    const result = store.filteredNotifications();
    expect(result.every(n => n.type === 'warning')).toBe(true);
    expect(result.length).toBe(1);
  });

  it('typeCounts should count non-archived by type', () => {
    store.setNotifications(NOTIFS);
    expect(store.typeCounts()).toEqual({
      error: 1,
      warning: 1,
      success: 1,
      info: 1,
    });
  });

  it('groups should split today and earlier', () => {
    const yesterday = new Date(Date.now() - 26 * 60 * 60_000).toISOString();
    store.setNotifications([
      makeNotif({ id: 'today', createdAt: new Date().toISOString() }),
      makeNotif({ id: 'old', createdAt: yesterday, read: true }),
    ]);
    expect(store.groups().today.map(n => n.id)).toContain('today');
    expect(store.groups().earlier.map(n => n.id)).toContain('old');
  });

  it('markRead should set read=true for the given id', () => {
    store.setNotifications(NOTIFS);
    store.markRead('n1');
    expect(store.notifications().find(n => n.id === 'n1')!.read).toBe(true);
  });

  it('markAllRead should set all notifications to read=true', () => {
    store.setNotifications(NOTIFS);
    store.markAllRead();
    expect(store.notifications().every(n => n.read)).toBe(true);
  });

  it('archive should remove item from filteredNotifications', () => {
    store.setNotifications(NOTIFS);
    store.setFilter('all');
    store.archive('n1');
    expect(store.filteredNotifications().some(n => n.id === 'n1')).toBe(false);
  });

  it('clearAll should empty the list', () => {
    store.setNotifications(NOTIFS);
    store.clearAll();
    expect(store.notifications()).toEqual([]);
  });

  it('prependNotification should add to the front of the list', () => {
    store.setNotifications([makeNotif({ id: 'existing' })]);
    store.prependNotification(makeNotif({ id: 'new' }));
    expect(store.notifications()[0].id).toBe('new');
  });

  it('setFilter should change the active filter', () => {
    store.setFilter('error');
    expect(store.filter()).toBe('error');
    store.setFilter('info');
    expect(store.filter()).toBe('info');
  });
});
