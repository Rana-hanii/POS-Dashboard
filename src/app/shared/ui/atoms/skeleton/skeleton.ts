import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

@Component({
  selector: 'app-skeleton',
  template: `<span [class]="classes()" [style]="styles()" aria-hidden="true"></span>`,
  styleUrl: './skeleton.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  readonly variant = input<SkeletonVariant>('rect');
  readonly width   = input<string>('100%');
  readonly height  = input<string>('16px');

  protected readonly classes = computed(
    () => `skeleton skeleton--${this.variant()}`,
  );

  protected readonly styles = computed(() => ({
    width:  this.width(),
    height: this.variant() === 'circle' ? this.width() : this.height(),
  }));
}
