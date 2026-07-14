import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it('should start with empty queue', () => {
    expect(service.queue()).toEqual([]);
  });

  // ── show ───────────────────────────────────────────────────────────────────

  it('should add a toast to the queue', () => {
    service.show('Title', 'Body', 'info');
    expect(service.queue().length).toBe(1);
  });

  it('should store correct title, body, and type', () => {
    service.show('Alert!', 'Something went wrong.', 'error');
    const toast = service.queue()[0];
    expect(toast.title).toBe('Alert!');
    expect(toast.body).toBe('Something went wrong.');
    expect(toast.type).toBe('error');
  });

  it('should default type to info when not provided', () => {
    service.show('Hello', 'World');
    expect(service.queue()[0].type).toBe('info');
  });

  it('should assign a unique id to each toast', () => {
    service.show('T1', 'B1', 'success');
    service.show('T2', 'B2', 'warning');
    const ids = service.queue().map(t => t.id);
    expect(new Set(ids).size).toBe(2);
  });

  // ── max 5 cap ──────────────────────────────────────────────────────────────

  it('should cap queue at 5 toasts', () => {
    for (let i = 0; i < 8; i++) {
      service.show(`Toast ${i}`, 'body', 'info');
    }
    expect(service.queue().length).toBe(5);
  });

  it('should keep the most recent 5 when cap is exceeded', () => {
    for (let i = 0; i < 8; i++) {
      service.show(`Toast ${i}`, 'body', 'info');
    }
    // The oldest (Toast 0, 1, 2) should be evicted
    const titles = service.queue().map(t => t.title);
    expect(titles).not.toContain('Toast 0');
    expect(titles).toContain('Toast 7');
  });

  // ── dismiss ────────────────────────────────────────────────────────────────

  it('dismiss should remove the toast with the given id', () => {
    service.show('Keep', 'body', 'info');
    service.show('Remove', 'body', 'warning');
    const idToRemove = service.queue().find(t => t.title === 'Remove')!.id;
    service.dismiss(idToRemove);
    expect(service.queue().some(t => t.id === idToRemove)).toBe(false);
    expect(service.queue().some(t => t.title === 'Keep')).toBe(true);
  });

  it('dismiss with unknown id should not throw', () => {
    service.show('Keep', 'body', 'info');
    expect(() => service.dismiss('non-existent-id')).not.toThrow();
    expect(service.queue().length).toBe(1);
  });

  // ── auto-dismiss ───────────────────────────────────────────────────────────

  it('should auto-dismiss after 4 seconds', () => {
    vi.useFakeTimers();
    service.show('Auto', 'body', 'success');
    const id = service.queue()[0].id;
    expect(service.queue().length).toBe(1);

    vi.advanceTimersByTime(4000);

    expect(service.queue().some(t => t.id === id)).toBe(false);
  });

  it('should keep toast before 4 seconds have elapsed', () => {
    vi.useFakeTimers();
    service.show('Stay', 'body', 'info');
    vi.advanceTimersByTime(3000);
    expect(service.queue().length).toBe(1);
    vi.advanceTimersByTime(1500); // total 4500ms → auto-dismiss fires
  });

  // ── multiple toasts ────────────────────────────────────────────────────────

  it('should handle multiple toasts with independent dismiss timers', () => {
    vi.useFakeTimers();
    service.show('A', 'body', 'info');
    vi.advanceTimersByTime(2000);
    service.show('B', 'body', 'success');
    vi.advanceTimersByTime(2000); // A dismisses at 4000ms total
    expect(service.queue().some(t => t.title === 'A')).toBe(false);
    expect(service.queue().some(t => t.title === 'B')).toBe(true);
    vi.advanceTimersByTime(2000); // B dismisses at 4000ms after its creation
    expect(service.queue().length).toBe(0);
  });
});
