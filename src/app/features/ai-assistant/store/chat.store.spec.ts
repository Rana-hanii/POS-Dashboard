import { describe, it, expect, beforeEach } from 'vitest';

import { ChatStore } from './chat.store';

describe('ChatStore', () => {
  let store: ChatStore;

  beforeEach(() => {
    store = new ChatStore();
  });

  it('should start idle', () => {
    expect(store.status()).toBe('idle');
    expect(store.isBusy()).toBe(false);
  });

  it('should track busy when thinking or streaming', () => {
    store.setStatus('thinking');
    expect(store.isBusy()).toBe(true);
    store.setStatus('streaming');
    expect(store.isBusy()).toBe(true);
    store.setStatus('completed');
    expect(store.isBusy()).toBe(false);
  });

  it('should reset transient status and errors', () => {
    store.setStatus('failed');
    store.setError('boom');
    store.setFollowUps(['a']);
    store.setStreamingMessageId('x');
    store.resetTransient();
    expect(store.status()).toBe('idle');
    expect(store.error()).toBeNull();
    expect(store.followUps()).toEqual([]);
    expect(store.streamingMessageId()).toBeNull();
  });
});
