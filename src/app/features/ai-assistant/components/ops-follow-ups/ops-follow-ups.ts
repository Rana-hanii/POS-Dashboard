import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-ops-follow-ups',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <div class="follow" role="group" aria-label="Suggested follow-up questions">
        <span class="follow__label">Follow up</span>
        <div class="follow__list">
          @for (q of items(); track q) {
            <button type="button" class="follow__chip" (click)="select.emit(q)">
              {{ q }}
            </button>
          }
        </div>
      </div>
    }
  `,
  styleUrl: './ops-follow-ups.css',
})
export class OpsFollowUpsComponent {
  readonly items = input<readonly string[]>([]);
  readonly select = output<string>();
}
