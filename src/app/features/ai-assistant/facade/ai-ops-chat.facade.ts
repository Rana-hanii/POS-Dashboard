import { Injectable, inject } from '@angular/core';

import { AiOpsChatService } from '../services/ai-ops-chat.service';
import { ChatStore } from '../store/chat.store';
import { ConversationStore } from '../store/conversation.store';
import { PromptStore } from '../store/prompt.store';
import type { OpsIntent, OpsSuggestedPrompt } from '../models/ai-ops-chat.model';

@Injectable({ providedIn: 'root' })
export class AiOpsChatFacade {
  private readonly service = inject(AiOpsChatService);
  private readonly chatStore = inject(ChatStore);
  private readonly conversationStore = inject(ConversationStore);
  private readonly promptStore = inject(PromptStore);

  // Chat UX
  readonly status = this.chatStore.status;
  readonly thinkingStep = this.chatStore.thinkingStep;
  readonly streamingMessageId = this.chatStore.streamingMessageId;
  readonly composerText = this.chatStore.composerText;
  readonly error = this.chatStore.error;
  readonly isBusy = this.chatStore.isBusy;
  readonly followUps = this.chatStore.followUps;
  readonly lastFailedPayload = this.chatStore.lastFailedPayload;

  // Conversations
  readonly conversations = this.conversationStore.conversations;
  readonly filteredConversations = this.conversationStore.filteredConversations;
  readonly pinnedConversations = this.conversationStore.pinnedConversations;
  readonly activeConversationId = this.conversationStore.activeConversationId;
  readonly activeConversation = this.conversationStore.activeConversation;
  readonly activeMessages = this.conversationStore.activeMessages;
  readonly searchQuery = this.conversationStore.searchQuery;

  // Prompts
  readonly prompts = this.promptStore.prompts;
  readonly favorites = this.promptStore.favorites;
  readonly recentPrompts = this.promptStore.recent;

  initialize(): void {
    this.service.initialize();
  }

  send(message: string, intentHint?: OpsIntent): void {
    this.service.send({ message, intentHint });
  }

  retry(): void {
    this.service.retry();
  }

  cancel(): void {
    this.service.cancel();
  }

  usePrompt(prompt: OpsSuggestedPrompt): void {
    this.service.usePrompt(prompt);
  }

  newConversation(): void {
    this.service.newConversation();
  }

  selectConversation(id: string): void {
    this.service.selectConversation(id);
  }

  renameConversation(id: string, title: string): void {
    this.service.renameConversation(id, title);
  }

  togglePin(id: string): void {
    this.service.togglePin(id);
  }

  deleteConversation(id: string): void {
    this.service.deleteConversation(id);
  }

  clearConversation(): void {
    this.service.clearConversation();
  }

  exportConversation(): string {
    return this.service.exportConversation();
  }

  setComposerText(text: string): void {
    this.service.setComposerText(text);
  }

  setSearchQuery(query: string): void {
    this.service.setSearchQuery(query);
  }

  toggleFavoritePrompt(id: string): void {
    this.service.toggleFavoritePrompt(id);
  }

  sendFollowUp(text: string): void {
    this.service.sendFollowUp(text);
  }
}
