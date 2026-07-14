import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { NotificationsRepository } from './notifications.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { NotificationDto } from '../dto/notification.dto';

const makeDto = (overrides: Partial<NotificationDto> = {}): NotificationDto => ({
  id: 'n1',
  title: 'Order ready',
  body: 'Table 4 order is ready',
  type: 'success',
  createdAt: '2026-01-01T00:00:00.000Z',
  read: false,
  ...overrides,
});

describe('NotificationsRepository', () => {
  let repo: NotificationsRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(NotificationsRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getAll ────────────────────────────────────────────────────────────────────

  it('getAll should GET /api/notifications and adapt the response', () => {
    let result: unknown;
    repo.getAll().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/notifications');
    expect(req.request.method).toBe('GET');
    req.flush([makeDto(), makeDto({ id: 'n2', archived: true })]);

    expect(result).toEqual([
      { id: 'n1', title: 'Order ready', body: 'Table 4 order is ready', type: 'success', createdAt: '2026-01-01T00:00:00.000Z', read: false, archived: false, actionLabel: undefined, actionRoute: undefined },
      { id: 'n2', title: 'Order ready', body: 'Table 4 order is ready', type: 'success', createdAt: '2026-01-01T00:00:00.000Z', read: false, archived: true, actionLabel: undefined, actionRoute: undefined },
    ]);
  });

  it('getAll should default archived to false when omitted from the DTO', () => {
    let result: { archived?: boolean }[] = [];
    repo.getAll().subscribe(r => (result = r));

    httpMock.expectOne('/api/notifications').flush([makeDto()]);

    expect(result[0].archived).toBe(false);
  });

  // ── markRead ──────────────────────────────────────────────────────────────────

  it('markRead should PATCH /api/notifications/:id/read and adapt the response', () => {
    let result: unknown;
    repo.markRead('n1').subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/notifications/n1/read');
    expect(req.request.method).toBe('PATCH');
    req.flush(makeDto({ read: true }));

    expect((result as { read: boolean }).read).toBe(true);
  });

  // ── markAllRead ───────────────────────────────────────────────────────────────

  it('markAllRead should POST /api/notifications/read-all', () => {
    let result: { success: boolean } | undefined;
    repo.markAllRead().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/notifications/read-all');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true });

    expect(result).toEqual({ success: true });
  });

  // ── archive ───────────────────────────────────────────────────────────────────

  it('archive should POST /api/notifications/:id/archive', () => {
    let result: { success: boolean } | undefined;
    repo.archive('n1').subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/notifications/n1/archive');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true });

    expect(result).toEqual({ success: true });
  });

  // ── clearAll ──────────────────────────────────────────────────────────────────

  it('clearAll should DELETE /api/notifications/all', () => {
    let result: { success: boolean } | undefined;
    repo.clearAll().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/notifications/all');
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true });

    expect(result).toEqual({ success: true });
  });

  // ── Cache write-behind / fallback ────────────────────────────────────────────

  it('getAll should write the adapted list to the notifications-cache store', () => {
    repo.getAll().subscribe();
    httpMock.expectOne('/api/notifications').flush([makeDto()]);

    expect(cacheSpy.put).toHaveBeenCalledWith(
      'notifications-cache', 'notifications-list', expect.any(Array), expect.any(Number),
    );
  });

  it('getCachedAll should read from the notifications-cache store', async () => {
    cacheSpy.get.mockResolvedValue([makeDto()]);
    let result: unknown;
    repo.getCachedAll().subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('notifications-cache', 'notifications-list');
    expect(result).toEqual([makeDto()]);
  });
});
