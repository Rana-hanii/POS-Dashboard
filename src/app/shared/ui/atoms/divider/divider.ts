import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-divider',
  template: `<hr [class]="'divider divider--' + orientation()" [attr.aria-orientation]="orientation()" role="separator" />`,
  styleUrl: './divider.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerComponent {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
}
