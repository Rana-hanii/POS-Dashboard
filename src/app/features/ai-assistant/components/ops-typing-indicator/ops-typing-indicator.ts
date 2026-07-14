import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-ops-typing-indicator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="typing" role="status" aria-live="polite">
      <span class="typing__dots" aria-hidden="true">
        <i></i><i></i><i></i>
      </span>
      <span class="typing__label">{{ step() || 'Thinking…' }}</span>
    </div>
  `,
  styleUrl: './ops-typing-indicator.css',
})
export class OpsTypingIndicatorComponent {
  readonly step = input('');
}
