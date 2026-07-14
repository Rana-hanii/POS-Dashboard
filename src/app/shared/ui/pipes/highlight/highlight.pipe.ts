import { inject, Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Pure pipe — wraps matched substrings in <mark class="search-highlight">.
 * Only recomputes when `text` or `query` reference changes (pure: true).
 *
 * Usage: <span [innerHTML]="product.name | highlight : query()"></span>
 */
@Pipe({
  name:       'highlight',
  standalone: true,
  pure:       true,
})
export class HighlightPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(text: string, query: string): SafeHtml {
    if (!text)  return '';
    if (!query) return this.sanitizer.bypassSecurityTrustHtml(this.escape(text));

    // Escape special regex chars in the query
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex        = new RegExp(`(${escapedQuery})`, 'gi');

    // Split text on match boundaries; odd indices are matches (captured group)
    const parts   = text.split(regex);
    const html    = parts
      .map((part, i) =>
        i % 2 === 1
          ? `<mark class="search-highlight">${this.escape(part)}</mark>`
          : this.escape(part),
      )
      .join('');

    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private escape(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
