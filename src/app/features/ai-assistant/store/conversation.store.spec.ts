import { describe, it, expect, beforeEach } from 'vitest';

import { ConversationStore } from './conversation.store';

describe('ConversationStore', () => {
  let store: ConversationStore;

  beforeEach(() => {
    store = new ConversationStore();
  });

  it('should create and activate a conversation', () => {
    const conv = store.createConversation({ title: 'Test' });
    expect(store.activeConversationId()).toBe(conv.id);
    expect(store.conversations()).toHaveLength(1);
  });

  it('should append and update messages', () => {
    const conv = store.createConversation();
    store.appendMessage(conv.id, {
      id: 'm1',
      role: 'user',
      content: 'Hello',
      createdAt: new Date().toISOString(),
    });
    expect(store.activeMessages()).toHaveLength(1);

    store.updateMessage(conv.id, 'm1', { content: 'Hello world' });
    expect(store.activeMessages()[0].content).toBe('Hello world');
  });

  it('should pin, rename, delete, and search', () => {
    const a = store.createConversation({ id: 'c-a', title: 'Kitchen load' });
    store.createConversation({ id: 'c-b', title: 'Revenue today' });
    store.togglePin(a.id);
    expect(store.pinnedConversations()).toHaveLength(1);

    store.rename(a.id, 'Kitchen status');
    expect(store.conversations().find(c => c.id === a.id)?.title).toBe('Kitchen status');

    store.setSearchQuery('revenue');
    expect(store.filteredConversations().every(c => /revenue/i.test(c.title))).toBe(true);

    store.delete(a.id);
    expect(store.conversations().find(c => c.id === a.id)).toBeUndefined();
  });

  it('should clear active messages', () => {
    const conv = store.createConversation();
    store.appendMessage(conv.id, {
      id: 'm1',
      role: 'user',
      content: 'x',
      createdAt: new Date().toISOString(),
    });
    store.clearActiveMessages();
    expect(store.activeMessages()).toHaveLength(0);
  });
});
