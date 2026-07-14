import { describe, it, expect } from 'vitest';

import { renderOpsMarkdown } from './ops-markdown.util';

describe('renderOpsMarkdown', () => {
  it('should render headings and bold', () => {
    const html = renderOpsMarkdown('## Hello\n\n**bold** text');
    expect(html).toContain('md-h3');
    expect(html).toContain('<strong>bold</strong>');
  });

  it('should escape raw HTML', () => {
    const html = renderOpsMarkdown('<script>alert(1)</script>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('should render lists', () => {
    const html = renderOpsMarkdown('- one\n- two');
    expect(html).toContain('<ul');
    expect(html).toContain('<li>');
  });
});
