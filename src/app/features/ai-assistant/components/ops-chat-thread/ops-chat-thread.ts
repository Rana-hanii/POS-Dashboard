import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { LucideAngularModule, ArrowDown, Sparkles } from 'lucide-angular';

import { AiOpsChatFacade } from '../../facade/ai-ops-chat.facade';
import { OpsMessageBubbleComponent } from '../ops-message-bubble/ops-message-bubble';
import { OpsTypingIndicatorComponent } from '../ops-typing-indicator/ops-typing-indicator';
import { OpsSuggestedPromptsComponent } from '../ops-suggested-prompts/ops-suggested-prompts';
import type { OpsSuggestedPrompt } from '../../models/ai-ops-chat.model';

@Component({
  selector: 'app-ops-chat-thread',
  standalone: true,
  imports: [
    LucideAngularModule,
    OpsMessageBubbleComponent,
    OpsTypingIndicatorComponent,
    OpsSuggestedPromptsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="thread" role="main" aria-label="AI conversation">
      <div
        #scrollEl
        class="thread__scroll"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        (scroll)="onScroll()"
      >
        @if (!facade.activeMessages().length) {
          <div class="welcome">
            <div class="welcome__icon" aria-hidden="true">
              <lucide-icon [img]="SparklesIcon" [size]="28" />
            </div>
            <h2 class="welcome__title">AI Operations Assistant</h2>
            <p class="welcome__sub">
              Ask about delayed orders, kitchen load, revenue, inventory, and more.
              Answers use live dashboard data — no external AI APIs.
            </p>
            <app-ops-suggested-prompts
              [prompts]="facade.prompts()"
              (select)="onPrompt($event)"
            />
          </div>
        } @else {
          <div class="thread__messages">
            @for (msg of facade.activeMessages(); track msg.id) {
              <app-ops-message-bubble
                [message]="msg"
                [showFollowUps]="msg.role === 'assistant' && !msg.isPartial && msg.id === lastAssistantId()"
                (followUp)="facade.sendFollowUp($event)"
              />
            }

            @if (facade.status() === 'thinking' || facade.status() === 'streaming') {
              <app-ops-typing-indicator [step]="facade.thinkingStep()" />
            }
          </div>
        }

        @if (facade.error()) {
          <div class="thread__error" role="alert">
            <span>{{ facade.error() }}</span>
            <button type="button" class="thread__retry" (click)="facade.retry()">Retry</button>
          </div>
        }
      </div>

      @if (showScrollBtn()) {
        <button
          type="button"
          class="thread__scroll-btn"
          (click)="scrollToBottom(true)"
          aria-label="Scroll to bottom"
        >
          <lucide-icon [img]="ArrowIcon" [size]="16" aria-hidden="true" />
        </button>
      }
    </div>
  `,
  styleUrl: './ops-chat-thread.css',
})
export class OpsChatThreadComponent implements AfterViewChecked {
  protected readonly facade = inject(AiOpsChatFacade);
  protected readonly SparklesIcon = Sparkles;
  protected readonly ArrowIcon = ArrowDown;

  @ViewChild('scrollEl') private scrollRef?: ElementRef<HTMLDivElement>;

  private readonly stickToBottom = signal(true);
  protected readonly showScrollBtn = signal(false);
  private pendingScroll = false;

  ngAfterViewChecked(): void {
    if (this.stickToBottom() || this.pendingScroll) {
      this.scrollToBottom(false);
      this.pendingScroll = false;
    }
  }

  protected lastAssistantId(): string | null {
    const msgs = this.facade.activeMessages();
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'assistant') return msgs[i].id;
    }
    return null;
  }

  protected onPrompt(prompt: OpsSuggestedPrompt): void {
    this.facade.usePrompt(prompt);
    this.pendingScroll = true;
  }

  protected onScroll(): void {
    const el = this.scrollRef?.nativeElement;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distance < 64;
    this.stickToBottom.set(nearBottom);
    this.showScrollBtn.set(!nearBottom);
  }

  protected scrollToBottom(force: boolean): void {
    const el = this.scrollRef?.nativeElement;
    if (!el) return;
    if (force) this.stickToBottom.set(true);
    el.scrollTop = el.scrollHeight;
    this.showScrollBtn.set(false);
  }
}
