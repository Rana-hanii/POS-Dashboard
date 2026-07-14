import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  input,
} from '@angular/core';

/**
 * Shared card shell — applies `.ui-card` base styles from _card.css on the host.
 * Feature cards add their own modifier class (e.g. `kpi-card`, `order-card`).
 * Classes must live on the host so parent component styles (encapsulation) apply.
 */
@Component({
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  styles: `:host { display: block; height: 100%; }`,
})
export class CardComponent {
  readonly modifierClass = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly ariaHidden = input<boolean | null>(null);
  readonly role = input<string | null>(null);

  @HostBinding('class')
  get hostClass(): string {
    return `ui-card ${this.modifierClass()}`.trim();
  }

  @HostBinding('attr.role')
  get hostRole(): string | null {
    return this.role();
  }

  @HostBinding('attr.aria-label')
  get hostAriaLabel(): string | null {
    return this.ariaLabel();
  }

  @HostBinding('attr.aria-hidden')
  get hostAriaHidden(): string | null {
    const hidden = this.ariaHidden();
    return hidden === null ? null : String(hidden);
  }
}
