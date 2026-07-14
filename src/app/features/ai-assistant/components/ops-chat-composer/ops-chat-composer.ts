import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Send, Mic, Paperclip, Square } from 'lucide-angular';

import { AiOpsChatFacade } from '../../facade/ai-ops-chat.facade';
import { OpsSuggestedPromptsComponent } from '../ops-suggested-prompts/ops-suggested-prompts';
import type { OpsSuggestedPrompt } from '../../models/ai-ops-chat.model';

@Component({
  selector: 'app-ops-chat-composer',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, OpsSuggestedPromptsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="composer">
      @if (!facade.activeMessages().length) {
        <app-ops-suggested-prompts
          [prompts]="facade.prompts()"
          (select)="onPrompt($event)"
        />
      }

      <div class="composer__box">
        <button
          type="button"
          class="composer__icon-btn"
          disabled
          aria-label="Attach file (coming soon)"
          title="Attachments coming soon"
        >
          <lucide-icon [img]="AttachIcon" [size]="18" aria-hidden="true" />
        </button>

        <label class="sr-only" for="ops-chat-input">Message the AI operations assistant</label>
        <textarea
          id="ops-chat-input"
          class="composer__input"
          rows="1"
          placeholder="Ask about orders, kitchen, revenue…"
          [ngModel]="facade.composerText()"
          (ngModelChange)="facade.setComposerText($event)"
          (keydown)="onKeydown($event)"
          [disabled]="facade.isBusy()"
        ></textarea>

        <button
          type="button"
          class="composer__icon-btn"
          disabled
          aria-label="Voice input (coming soon)"
          title="Voice coming soon"
        >
          <lucide-icon [img]="MicIcon" [size]="18" aria-hidden="true" />
        </button>

        @if (facade.isBusy()) {
          <button
            type="button"
            class="composer__send composer__send--cancel"
            (click)="facade.cancel()"
            aria-label="Cancel response"
          >
            <lucide-icon [img]="StopIcon" [size]="16" aria-hidden="true" />
            Cancel
          </button>
        } @else {
          <button
            type="button"
            class="composer__send"
            (click)="send()"
            [disabled]="!facade.composerText().trim()"
            aria-label="Send message"
          >
            <lucide-icon [img]="SendIcon" [size]="16" aria-hidden="true" />
            Send
          </button>
        }
      </div>
    </div>
  `,
  styleUrl: './ops-chat-composer.css',
})
export class OpsChatComposerComponent {
  protected readonly facade = inject(AiOpsChatFacade);

  protected readonly AttachIcon = Paperclip;
  protected readonly MicIcon = Mic;
  protected readonly SendIcon = Send;
  protected readonly StopIcon = Square;

  protected send(): void {
    const text = this.facade.composerText().trim();
    if (!text) return;
    this.facade.send(text);
  }

  protected onPrompt(prompt: OpsSuggestedPrompt): void {
    this.facade.usePrompt(prompt);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
    if (event.key === 'Escape' && this.facade.isBusy()) {
      this.facade.cancel();
    }
  }
}
