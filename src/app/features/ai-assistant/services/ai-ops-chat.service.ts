import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timeout, Subscription } from 'rxjs';

import { ChatStore } from '../store/chat.store';
import { ConversationStore } from '../store/conversation.store';
import { PromptStore } from '../store/prompt.store';
import { AiOpsChatRepository } from '../repositories/ai-ops-chat.repository';
import { AiContextAggregator } from './ai-context-aggregator.service';
import { AiStreamEngine } from './ai-stream.engine';
import {
  DEFAULT_THINKING_STEPS,
  type OpsChatSendPayload,
  type OpsIntent,
  type OpsSuggestedPrompt,
} from '../models/ai-ops-chat.model';
import { OrdersFacade } from '../../orders/facade/orders.facade';
import { KitchenFacade } from '../../kitchen/facade/kitchen.facade';
import { OverviewFacade } from '../../overview/facade/overview.facade';
import { ReportsFacade } from '../../reports/facade/reports.facade';
import { ProductSearchFacade } from '../../inventory/facade/product-search.facade';
import { NotificationsFacade } from '../../notifications/facade/notifications.facade';

@Injectable({ providedIn: 'root' })
export class AiOpsChatService {
  private readonly chatStore = inject(ChatStore);
  private readonly conversationStore = inject(ConversationStore);
  private readonly promptStore = inject(PromptStore);
  private readonly repo = inject(AiOpsChatRepository);
  private readonly context = inject(AiContextAggregator);
  private readonly streamEngine = inject(AiStreamEngine);
  private readonly destroyRef = inject(DestroyRef);

  private readonly ordersFacade = inject(OrdersFacade);
  private readonly kitchenFacade = inject(KitchenFacade);
  private readonly overviewFacade = inject(OverviewFacade);
  private readonly reportsFacade = inject(ReportsFacade);
  private readonly inventoryFacade = inject(ProductSearchFacade);
  private readonly notificationsFacade = inject(NotificationsFacade);

  private httpSub: Subscription | null = null;
  private streamSub: Subscription | null = null;
  private initialized = false;

  initialize(): void {
    if (this.initialized) return;
    this.initialized = true;

    // Warm domain stores used by context snapshots
    this.ordersFacade.initialize();
    this.kitchenFacade.initialize();
    this.overviewFacade.loadDashboard();
    this.reportsFacade.initialize();
    this.inventoryFacade.initialize();
    this.notificationsFacade.initialize();

    this.repo.getPrompts().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: prompts => this.promptStore.setPrompts(prompts),
      error: () => { /* defaults already in store */ },
    });

    this.repo.getHistory().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: history => {
        if (history.length) {
          this.conversationStore.setConversations(history);
        }
      },
    });
  }

  send(payload: OpsChatSendPayload): void {
    const text = payload.message.trim();
    if (!text || this.chatStore.isBusy()) return;

    this.cancel();

    let conversationId = this.conversationStore.activeConversationId();
    if (!conversationId) {
      const conv = this.conversationStore.createConversation({
        title: text.slice(0, 48),
      });
      conversationId = conv.id;
    }

    const userMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user' as const,
      content: text,
      createdAt: new Date().toISOString(),
    };
    this.conversationStore.appendMessage(conversationId, userMessage);
    this.chatStore.setComposerText('');
    this.chatStore.setError(null);
    this.chatStore.setFollowUps([]);
    this.chatStore.setIsSending(true);
    this.chatStore.setStatus('thinking');
    this.chatStore.setThinkingStep(DEFAULT_THINKING_STEPS[0]);
    this.chatStore.setLastFailedPayload(payload);

    const intent = this.context.detectIntent(text, payload.intentHint);
    const snapshot = this.context.buildSnapshot();

    this.httpSub = this.repo
      .sendChat({
        conversationId,
        message: text,
        intentHint: intent,
        memory: this.conversationStore.memorySlice(),
        context: snapshot,
      })
      .pipe(timeout(12_000))
      .subscribe({
        next: response => {
          this.chatStore.setIsSending(false);
          this.chatStore.setLastFailedPayload(null);

          if (response.titleSuggestion) {
            const active = this.conversationStore.activeConversation();
            if (active && (active.title === 'New conversation' || active.messages.length <= 2)) {
              this.conversationStore.rename(response.conversationId, response.titleSuggestion);
            }
          }

          const aiId = response.messageId;
          this.conversationStore.appendMessage(response.conversationId, {
            id: aiId,
            role: 'assistant',
            content: '',
            createdAt: new Date().toISOString(),
            isPartial: true,
            intent: response.intent,
            thinkingSteps: response.thinkingSteps,
          });
          this.chatStore.setStreamingMessageId(aiId);
          this.chatStore.setStatus('streaming');

          let accumulated = '';
          const steps = response.thinkingSteps.length
            ? response.thinkingSteps
            : DEFAULT_THINKING_STEPS;

          this.streamSub = this.streamEngine.stream(steps, response.markdown).subscribe({
            next: ev => {
              if (ev.type === 'step' && ev.value) {
                this.chatStore.setThinkingStep(ev.value);
              }
              if (ev.type === 'token' && ev.value) {
                accumulated += ev.value;
                this.conversationStore.updateMessage(response.conversationId, aiId, {
                  content: accumulated,
                });
              }
              if (ev.type === 'done') {
                this.conversationStore.updateMessage(response.conversationId, aiId, {
                  content: response.markdown,
                  blocks: response.blocks,
                  followUps: response.followUps,
                  isPartial: false,
                });
                this.chatStore.setFollowUps(response.followUps);
                this.chatStore.setStatus('completed');
                this.chatStore.setStreamingMessageId(null);
                this.chatStore.setThinkingStep('');
                this.persistActive();
              }
              if (ev.type === 'cancelled') {
                this.conversationStore.updateMessage(response.conversationId, aiId, {
                  content: accumulated || '…',
                  isPartial: true,
                });
                this.chatStore.setStatus('cancelled');
                this.chatStore.setStreamingMessageId(null);
              }
            },
          });
        },
        error: err => {
          this.chatStore.setIsSending(false);
          this.chatStore.setStatus('failed');
          this.chatStore.setThinkingStep('');
          const message =
            err?.name === 'TimeoutError'
              ? 'AI timed out. Please retry.'
              : 'AI service unavailable. Please retry.';
          this.chatStore.setError(message);
          this.chatStore.setLastFailedPayload(payload);
        },
      });
  }

  retry(): void {
    const payload = this.chatStore.lastFailedPayload();
    if (payload) this.send(payload);
  }

  cancel(): void {
    this.httpSub?.unsubscribe();
    this.httpSub = null;
    this.streamSub?.unsubscribe();
    this.streamSub = null;
    this.streamEngine.cancel();

    const convId = this.conversationStore.activeConversationId();
    const msgId = this.chatStore.streamingMessageId();
    if (convId && msgId) {
      this.conversationStore.updateMessage(convId, msgId, { isPartial: true });
    }
    if (this.chatStore.isBusy()) {
      this.chatStore.setStatus('cancelled');
      this.chatStore.setIsSending(false);
      this.chatStore.setStreamingMessageId(null);
      this.chatStore.setThinkingStep('');
    }
  }

  usePrompt(prompt: OpsSuggestedPrompt): void {
    this.promptStore.addRecent(prompt);
    this.send({ message: prompt.prompt, intentHint: prompt.intent });
  }

  newConversation(): void {
    this.cancel();
    this.chatStore.resetTransient();
    this.conversationStore.createConversation();
  }

  selectConversation(id: string): void {
    this.cancel();
    this.chatStore.resetTransient();
    this.conversationStore.setActive(id);
  }

  renameConversation(id: string, title: string): void {
    this.conversationStore.rename(id, title);
    this.persistActive();
  }

  togglePin(id: string): void {
    this.conversationStore.togglePin(id);
    this.persistActive();
  }

  deleteConversation(id: string): void {
    this.conversationStore.delete(id);
    this.repo.getHistory().subscribe(); // soft sync
  }

  clearConversation(): void {
    this.cancel();
    this.conversationStore.clearActiveMessages();
    this.chatStore.resetTransient();
    this.persistActive();
  }

  exportConversation(): string {
    return this.conversationStore.exportActive();
  }

  setComposerText(text: string): void {
    this.chatStore.setComposerText(text);
  }

  setSearchQuery(query: string): void {
    this.conversationStore.setSearchQuery(query);
  }

  toggleFavoritePrompt(id: string): void {
    this.promptStore.toggleFavorite(id);
  }

  sendFollowUp(text: string, intent?: OpsIntent): void {
    this.send({ message: text, intentHint: intent });
  }

  private persistActive(): void {
    const conv = this.conversationStore.activeConversation();
    if (!conv) return;
    this.repo.saveConversation(conv).subscribe({
      error: () => { /* non-fatal */ },
    });
  }
}
