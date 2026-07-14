import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SpinnerSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-spinner',
  template: `
    <span
      [class]="'spinner spinner--' + size()"
      role="status"
      [attr.aria-label]="label()"
    >
      <span class="sr-only">{{ label() }}</span>
    </span>
  `,
  styleUrl: './spinner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  readonly size  = input<SpinnerSize>('md');
  readonly label = input<string>('Loading…');
}
