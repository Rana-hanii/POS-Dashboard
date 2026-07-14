import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-avatar',
  template: `
    <div
      [class]="hostClasses()"
      [attr.aria-label]="name() ? name() + ' avatar' : null"
      role="img"
    >
      @if (src()) {
        <img
          [ngSrc]="src()!"
          [alt]="name() ?? 'User avatar'"
          fill
          class="avatar__img"
        />
      } @else {
        <span class="avatar__initials" aria-hidden="true">{{ initials() }}</span>
      }

      @if (status()) {
        <span
          class="avatar__status"
          [class]="'avatar__status--' + status()"
          [attr.aria-label]="status() + ' status'"
        ></span>
      }
    </div>
  `,
  styleUrl: './avatar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage],
})
export class AvatarComponent {
  readonly name   = input<string | undefined>(undefined);
  readonly src    = input<string | undefined>(undefined);
  readonly size   = input<AvatarSize>('md');
  readonly status = input<'online' | 'offline' | 'busy' | undefined>(undefined);

  protected readonly initials = computed(() => {
    const n = this.name();
    if (!n) return '?';
    return n
      .split(' ')
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  });

  protected readonly hostClasses = computed(
    () => `avatar avatar--${this.size()}`,
  );
}
