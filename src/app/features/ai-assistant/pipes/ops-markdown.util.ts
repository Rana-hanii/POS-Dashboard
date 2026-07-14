/**
 * Pure markdown renderer used by OpsMarkdownPipe and unit tests.
 */
export function renderOpsMarkdown(src: string): string {
  const escaped = src
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const lines = escaped.split('\n');
  const out: string[] = [];
  let inCode = false;
  let inUl = false;
  let inTable = false;

  const closeUl = (): void => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
  };
  const closeTable = (): void => {
    if (inTable) {
      out.push('</tbody></table>');
      inTable = false;
    }
  };

  const inline = (text: string): string =>
    text
      .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (line.startsWith('```')) {
      closeUl();
      closeTable();
      if (inCode) {
        out.push('</code></pre>');
        inCode = false;
      } else {
        out.push('<pre class="md-pre"><code>');
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      out.push(`${line}\n`);
      continue;
    }

    if (line.startsWith('|') && line.endsWith('|')) {
      closeUl();
      const cells = line
        .slice(1, -1)
        .split('|')
        .map(c => c.trim());
      if (cells.every(c => /^:?-+:?$/.test(c))) {
        continue;
      }
      if (!inTable) {
        out.push('<table class="md-table"><thead><tr>');
        cells.forEach(c => out.push(`<th>${inline(c)}</th>`));
        out.push('</tr></thead><tbody>');
        inTable = true;
      } else {
        out.push('<tr>');
        cells.forEach(c => out.push(`<td>${inline(c)}</td>`));
        out.push('</tr>');
      }
      continue;
    }
    closeTable();

    if (/^[-*]\s+/.test(line)) {
      if (!inUl) {
        out.push('<ul class="md-ul">');
        inUl = true;
      }
      out.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }
    closeUl();

    if (line.startsWith('### ')) {
      out.push(`<h4 class="md-h4">${inline(line.slice(4))}</h4>`);
    } else if (line.startsWith('## ')) {
      out.push(`<h3 class="md-h3">${inline(line.slice(3))}</h3>`);
    } else if (line.startsWith('# ')) {
      out.push(`<h2 class="md-h2">${inline(line.slice(2))}</h2>`);
    } else if (line.trim() === '') {
      out.push('<br />');
    } else {
      out.push(`<p class="md-p">${inline(line)}</p>`);
    }
  }

  closeUl();
  closeTable();
  if (inCode) out.push('</code></pre>');
  return out.join('');
}
