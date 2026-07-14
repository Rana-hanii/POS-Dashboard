import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'
  | 'info';

export type BadgeSize = 'sm' | 'md';

@Component({
  selector: 'app-badge',
  template: `
    <span [class]="classes" [attr.aria-label]="ariaLabel()">
      <ng-content />
    </span>
  `,
  styleUrl: './badge.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly variant  = input<BadgeVariant>('neutral');
  readonly size     = input<BadgeSize>('md');
  readonly ariaLabel = input<string | undefined>(undefined);

  protected get classes(): string {
    return `badge badge--${this.variant()} badge--${this.size()}`;
  }
}
