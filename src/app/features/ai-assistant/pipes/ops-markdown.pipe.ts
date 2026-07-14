import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { renderOpsMarkdown } from './ops-markdown.util';

/**
 * Lightweight markdown → HTML for AI ops replies (lists, tables, code, headings, bold).
 */
@Pipe({ name: 'opsMarkdown', standalone: true })
export class OpsMarkdownPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string | null | undefined): SafeHtml {
    if (!value) return this.sanitizer.bypassSecurityTrustHtml('');
    return this.sanitizer.bypassSecurityTrustHtml(renderOpsMarkdown(value));
  }
}
