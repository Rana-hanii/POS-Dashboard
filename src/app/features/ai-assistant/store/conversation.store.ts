import { computed, Injectable, signal } from '@angular/core';

import type { OpsChatMessage, OpsConversation } from '../models/ai-ops-chat.model';
import { MEMORY_WINDOW } from '../models/ai-ops-chat.model';

@Injectable({ providedIn: 'root' })
export class ConversationStore {
  private readonly _conversations = signal<readonly OpsConversation[]>([]);
  private readonly _activeConversationId = signal<string | null>(null);
  private readonly _searchQuery = signal('');

  readonly conversations = this._conversations.asReadonly();
  readonly activeConversationId = this._activeConversationId.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();

  readonly activeConversation = computed(() => {
    const id = this._activeConversationId();
    return this._conversations().find(c => c.id === id) ?? null;
  });

  readonly activeMessages = computed(
    () => this.activeConversation()?.messages ?? [],
  );

  readonly pinnedConversations = computed(() =>
    this._conversations().filter(c => c.pinned),
  );

  readonly filteredConversations = computed(() => {
    const q = this._searchQuery().trim().toLowerCase();
    const list = this._conversations();
    if (!q) return list;
    return list.filter(
      c =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some(m => m.content.toLowerCase().includes(q)),
    );
  });

  readonly memorySlice = computed(() => {
    const messages = this.activeMessages();
    return messages.slice(-MEMORY_WINDOW).map(m => ({
      role: m.role,
      content: m.content,
    }));
  });

  setConversations(conversations: readonly OpsConversation[]): void {
    this._conversations.set(conversations);
  }

  setActive(id: string | null): void {
    this._activeConversationId.set(id);
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  upsertConversation(conversation: OpsConversation): void {
    this._conversations.update(list => {
      const idx = list.findIndex(c => c.id === conversation.id);
      if (idx === -1) return [conversation, ...list];
      const next = [...list];
      next[idx] = conversation;
      return next;
    });
  }

  createConversation(partial?: Partial<OpsConversation>): OpsConversation {
    const now = new Date().toISOString();
    const conversation: OpsConversation = {
      id: partial?.id ?? `conv-${Date.now()}`,
      title: partial?.title ?? 'New conversation',
      messages: partial?.messages ?? [],
      createdAt: partial?.createdAt ?? now,
      updatedAt: partial?.updatedAt ?? now,
      pinned: partial?.pinned ?? false,
    };
    this._conversations.update(list => [conversation, ...list]);
    this._activeConversationId.set(conversation.id);
    return conversation;
  }

  rename(id: string, title: string): void {
    this._conversations.update(list =>
      list.map(c => (c.id === id ? { ...c, title, updatedAt: new Date().toISOString() } : c)),
    );
  }

  togglePin(id: string): void {
    this._conversations.update(list =>
      list.map(c =>
        c.id === id ? { ...c, pinned: !c.pinned, updatedAt: new Date().toISOString() } : c,
      ),
    );
  }

  delete(id: string): void {
    this._conversations.update(list => list.filter(c => c.id !== id));
    if (this._activeConversationId() === id) {
      this._activeConversationId.set(null);
    }
  }

  clearActiveMessages(): void {
    const id = this._activeConversationId();
    if (!id) return;
    this._conversations.update(list =>
      list.map(c =>
        c.id === id
          ? { ...c, messages: [], updatedAt: new Date().toISOString(), title: 'New conversation' }
          : c,
      ),
    );
  }

  appendMessage(conversationId: string, message: OpsChatMessage): void {
    this._conversations.update(list =>
      list.map(c => {
        if (c.id !== conversationId) return c;
        return {
          ...c,
          messages: [...c.messages, message],
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  }

  updateMessage(
    conversationId: string,
    messageId: string,
    patch: Partial<OpsChatMessage>,
  ): void {
    this._conversations.update(list =>
      list.map(c => {
        if (c.id !== conversationId) return c;
        return {
          ...c,
          messages: c.messages.map(m =>
            m.id === messageId ? { ...m, ...patch } : m,
          ),
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  }

  exportActive(): string {
    const conv = this.activeConversation();
    if (!conv) return '';
    return JSON.stringify(conv, null, 2);
  }
}
