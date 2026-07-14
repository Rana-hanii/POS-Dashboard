import { describe, it, expect, beforeEach, vi } from 'vitest';

import { PromptStore } from './prompt.store';

const memory = new Map<string, string>();

describe('PromptStore', () => {
  beforeEach(() => {
    memory.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => { memory.set(k, v); },
      removeItem: (k: string) => { memory.delete(k); },
      clear: () => memory.clear(),
    });
  });

  it('should expose default prompts', () => {
    const store = new PromptStore();
    expect(store.prompts().length).toBeGreaterThan(0);
  });

  it('should toggle favorites and persist', () => {
    const store = new PromptStore();
    const id = store.prompts()[0].id;
    store.toggleFavorite(id);
    expect(store.favorites().some(p => p.id === id)).toBe(true);

    const store2 = new PromptStore();
    expect(store2.favoriteIds()).toContain(id);
  });

  it('should track recent prompts', () => {
    const store = new PromptStore();
    const prompt = store.prompts()[0];
    store.addRecent(prompt);
    expect(store.recent()[0].id).toBe(prompt.id);
  });
});
