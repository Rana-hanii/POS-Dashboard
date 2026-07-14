import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { OpsChatMessage } from '../../models/ai-ops-chat.model';
import { OpsMarkdownPipe } from '../../pipes/ops-markdown.pipe';
import { OpsRichCardComponent } from '../ops-rich-card/ops-rich-card';
import { OpsResponseTableComponent } from '../ops-response-table/ops-response-table';
import { OpsFollowUpsComponent } from '../ops-follow-ups/ops-follow-ups';

@Component({
  selector: 'app-ops-message-bubble',
  standalone: true,
  imports: [
    OpsMarkdownPipe,
    OpsRichCardComponent,
    OpsResponseTableComponent,
    OpsFollowUpsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="bubble"
      [class.bubble--user]="message().role === 'user'"
      [class.bubble--ai]="message().role === 'assistant'"
      [class.bubble--partial]="message().isPartial"
      [attr.aria-label]="message().role === 'user' ? 'Your message' : 'AI response'"
    >
      <div class="bubble__meta">
        <span class="bubble__role">{{ message().role === 'user' ? 'You' : 'Ops Assistant' }}</span>
        <time class="bubble__time" [attr.datetime]="message().createdAt">
          {{ timeLabel() }}
        </time>
      </div>

      @if (message().role === 'user') {
        <p class="bubble__text">{{ message().content }}</p>
      } @else {
        <div class="bubble__markdown" [innerHTML]="message().content | opsMarkdown"></div>

        @if (message().blocks?.length) {
          <div class="bubble__blocks">
            @for (block of message().blocks; track $index) {
              @if (block.type === 'table') {
                <app-ops-response-table [block]="$any(block)" />
              } @else {
                <app-ops-rich-card [block]="block" />
              }
            }
          </div>
        }

        @if (showFollowUps() && message().followUps?.length) {
          <app-ops-follow-ups
            [items]="message().followUps ?? []"
            (select)="followUp.emit($event)"
          />
        }
      }
    </article>
  `,
  styleUrl: './ops-message-bubble.css',
})
export class OpsMessageBubbleComponent {
  readonly message = input.required<OpsChatMessage>();
  readonly showFollowUps = input(false);
  readonly followUp = output<string>();

  protected timeLabel(): string {
    try {
      return new Date(this.message().createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }
}
