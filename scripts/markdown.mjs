export const escapeHtml = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function inline(text) {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+|mailto:[^\s)]+|\/(?!\/)[^\s)]+)\)/g, (_, label, href) => {
      const document = href.startsWith('/documents/');
      const download = document && /\.hwpx$/i.test(href);
      const newTab = href.startsWith('https:') || (document && /\.pdf$/i.test(href));
      const attributes = (document ? ' class="resource-link"' : '')
        + (download ? ' download' : '')
        + (newTab ? ' target="_blank" rel="noopener noreferrer"' : '')
        + (document && newTab ? ' aria-label="'+label+' (새 탭에서 열기)"' : '');
      return '<a href="'+href+'"'+attributes+'>'+label+'<span aria-hidden="true"> '+(download ? '↓' : '↗')+'</span></a>';
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

export function markdown(source) {
  const lines = source.replace(/<!--[\s\S]*?-->/g, '').trim().split(/\r?\n/);
  const output = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i++].trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
        if (!cells.every(x => /^:?-+:?$/.test(x))) rows.push(cells);
      }
      output.push(`<div class="table-scroll" role="region" aria-label="${escapeHtml(rows[0].join(' · '))} 표" tabindex="0"><table><thead><tr>${rows[0].map(c=>`<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(c=>`<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) items.push(`<li>${inline(lines[i++].trim().slice(2))}</li>`);
      output.push(`<ul>${items.join('')}</ul>`);
    } else if (/^#{1,6} /.test(line)) {
      const [, marks, title] = line.match(/^(#{1,6}) (.+)$/);
      const level = Math.max(2, Math.min(4, marks.length));
      output.push(`<h${level}>${inline(title)}</h${level}>`); i++;
    } else {
      const paragraph = [];
      while (i < lines.length && lines[i].trim() && !/^(#|\||- )/.test(lines[i].trim())) paragraph.push(lines[i++].trim().replace(/^> /, ''));
      output.push(`<p>${inline(paragraph.join(' '))}</p>`);
    }
  }
  return output.join('\n');
}

export function sections(source, level = 2) {
  const parts = source.replace(/<!--[\s\S]*?-->/g, '').split(new RegExp(`^${'#'.repeat(level)} (.+)\\r?$`, 'm'));
  const result = { intro: parts[0].trim(), entries: [] };
  for (let i = 1; i < parts.length; i += 2) result.entries.push({ title: parts[i].trim(), body: parts[i+1].trim() });
  return result;
}
