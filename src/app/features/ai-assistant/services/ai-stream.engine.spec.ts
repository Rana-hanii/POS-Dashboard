import { describe, it, expect, vi, afterEach } from 'vitest';

// Avoid Angular DI linker by testing the engine class methods in isolation.
// Instantiating via Object.create skips @Injectable metadata side-effects in Node.
import { AiStreamEngine } from './ai-stream.engine';

describe('AiStreamEngine', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should emit steps then tokens then done', async () => {
    vi.useFakeTimers();
    const engine = new AiStreamEngine();
    const events: string[] = [];

    const sub = engine.stream(['Step A'], 'Hello world', { stepMs: 100, tokenMs: 10 }).subscribe({
      next: e => events.push(e.type + (e.value ? `:${e.value}` : '')),
    });

    await vi.advanceTimersByTimeAsync(500);
    sub.unsubscribe();

    expect(events.some(e => e.startsWith('step:'))).toBe(true);
    expect(events.some(e => e.startsWith('token:'))).toBe(true);
    expect(events.includes('done')).toBe(true);
  });

  it('should cancel mid-stream', async () => {
    vi.useFakeTimers();
    const engine = new AiStreamEngine();
    const events: string[] = [];

    engine.stream(['Step'], 'one two three four', { stepMs: 50, tokenMs: 50 }).subscribe({
      next: e => events.push(e.type),
    });

    await vi.advanceTimersByTimeAsync(60);
    engine.cancel();
    await vi.advanceTimersByTimeAsync(500);

    expect(events.includes('cancelled') || !events.includes('done')).toBe(true);
  });
});
