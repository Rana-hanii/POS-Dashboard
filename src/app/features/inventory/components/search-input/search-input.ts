import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideAngularModule, Search, X, Clock, ArrowUp } from 'lucide-angular';

import { ProductSearchFacade } from '../../facade/product-search.facade';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-input.html',
  styleUrls: ['./search-input.css'],
})
export class SearchInputComponent implements OnInit {
  readonly queryChanged = output<string>();

  protected readonly facade = inject(ProductSearchFacade);

  protected readonly SearchIcon = Search;
  protected readonly ClearIcon  = X;
  protected readonly ClockIcon  = Clock;
  protected readonly FillIcon   = ArrowUp;

  protected readonly isOpen         = signal(false);
  protected readonly activeIndex    = signal(-1);
  protected readonly inputValue     = signal('');

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly allSuggestions = computed<string[]>(() => {
    if (!this.isOpen()) return [];
    return this.facade.suggestions();
  });

  ngOnInit(): void {
    // Populate suggestions on first render
  }

  protected onInput(event: Event): void {
    const q = (event.target as HTMLInputElement).value;
    this.inputValue.set(q);
    this.activeIndex.set(-1);
    this.isOpen.set(true);
    this.facade.search(q);
    this.queryChanged.emit(q);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const suggestions = this.allSuggestions();
    const len = suggestions.length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.update(i => (i < len - 1 ? i + 1 : 0));
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update(i => (i > 0 ? i - 1 : len - 1));
        break;

      case 'Enter':
        event.preventDefault();
        if (this.activeIndex() >= 0 && suggestions[this.activeIndex()]) {
          this.selectSuggestion(suggestions[this.activeIndex()]);
        } else {
          this.closeSuggestions();
        }
        break;

      case 'Escape':
        event.preventDefault();
        this.closeSuggestions();
        this.inputRef()?.nativeElement.blur();
        break;

      case 'Tab':
        this.closeSuggestions();
        break;
    }
  }

  protected onFocus(): void {
    if (this.facade.suggestions().length > 0) {
      this.isOpen.set(true);
    }
  }

  protected onBlur(): void {
    // Delay so click on suggestion registers first
    setTimeout(() => this.isOpen.set(false), 150);
  }

  protected selectSuggestion(suggestion: string): void {
    this.inputValue.set(suggestion);
    this.facade.selectSuggestion(suggestion);
    this.queryChanged.emit(suggestion);
    this.closeSuggestions();
    this.inputRef()?.nativeElement.focus();
  }

  protected clear(): void {
    this.inputValue.set('');
    this.facade.search('');
    this.queryChanged.emit('');
    this.closeSuggestions();
    this.inputRef()?.nativeElement.focus();
  }

  private closeSuggestions(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }
}
