import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { OpsSuggestedPrompt } from '../../models/ai-ops-chat.model';

@Component({
  selector: 'app-ops-suggested-prompts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="prompts" role="list" [attr.aria-label]="label()">
      @for (p of prompts(); track p.id) {
        <button
          type="button"
          class="prompts__chip"
          role="listitem"
          (click)="select.emit(p)"
        >
          {{ p.label }}
        </button>
      }
    </div>
  `,
  styleUrl: './ops-suggested-prompts.css',
})
export class OpsSuggestedPromptsComponent {
  readonly prompts = input.required<readonly OpsSuggestedPrompt[]>();
  readonly label = input('Suggested prompts');
  readonly select = output<OpsSuggestedPrompt>();
}
