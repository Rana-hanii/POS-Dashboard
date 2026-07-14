import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideAngularModule, Search, X } from 'lucide-angular';

/**
 * SearchBoxComponent — reusable debounced search input molecule.
 *
 * Emits raw value on every keystroke — debounce is handled upstream
 * (OrdersService.searchSubject) to keep this component purely presentational.
 *
 * Features:
 *  - Search icon on left
 *  - Clear (×) button when value is non-empty
 *  - Keyboard: Escape clears and blurs
 *  - Full ARIA support
 */
@Component({
  selector: 'app-search-box',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="search-box" [class.search-box--focused]="isFocused()">
      <lucide-icon
        [img]="SearchIcon"
        size="16"
        class="search-box__icon"
        aria-hidden="true"
      />

      <input
        #inputEl
        type="search"
        class="search-box__input"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [attr.aria-label]="ariaLabel()"
        autocomplete="off"
        spellcheck="false"
        (input)="onInput($event)"
        (focus)="isFocused.set(true)"
        (blur)="isFocused.set(false)"
        (keydown.escape)="clear()"
      />

      @if (value()) {
        <button
          type="button"
          class="search-box__clear"
          aria-label="Clear search"
          (click)="clear()"
        >
          <lucide-icon [img]="ClearIcon" size="14" aria-hidden="true" />
        </button>
      }
    </div>
  `,
  styleUrl: './search-box.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBoxComponent {
  readonly placeholder = input('Search…');
  readonly disabled    = input(false);
  readonly ariaLabel   = input('Search');
  readonly value       = model('');

  readonly searchChange = output<string>();

  protected readonly SearchIcon = Search;
  protected readonly ClearIcon  = X;
  protected readonly isFocused  = signal(false);

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  protected onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.searchChange.emit(val);
  }

  clear(): void {
    this.value.set('');
    this.searchChange.emit('');
    this.inputEl()?.nativeElement.blur();
  }

  focus(): void {
    this.inputEl()?.nativeElement.focus();
  }
}
