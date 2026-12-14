import {
  createElement,
  PanelLeft,
  Download,
  Moon,
  Sun,
  FileText,
  Plus,
  Check,
  X,
  ChevronDown,
  Ellipsis,
  Trash2,
  Folder,
  FolderPlus,
  Pencil,
  Highlighter,
  Database,
  Upload,
  TriangleAlert,
  RotateCcw,
  BookOpen,
} from 'lucide';
import type { Project, Source, Code, Passage } from './model';
import { quote } from './files';

export const icons = {
  PanelLeft,
  Download,
  Moon,
  Sun,
  FileText,
  Plus,
  Check,
  X,
  ChevronDown,
  Ellipsis,
  Trash2,
  Folder,
  FolderPlus,
  Pencil,
  Highlighter,
  Database,
  Upload,
  TriangleAlert,
  RotateCcw,
  BookOpen,
};
export const icon = (name: keyof typeof icons) =>
  createElement(icons[name], {
    width: 17,
    height: 17,
    'stroke-width': 1.8,
    'aria-hidden': 'true',
  }).outerHTML;
export const esc = (str: string) =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export const control = (action: string, label: string, glyph: keyof typeof icons, id = '') =>
  `<button class="icon" data-act="${action}" data-id="${id}" title="${esc(label)}" aria-label="${esc(label)}">${icon(glyph)}</button>`;
export const dot = (code: Code) => `<i class="dot" style="--tone:${code.color}"></i>`;
export const tag = (code: Code) =>
  `<span class="tag" style="--tone:${code.color}">${dot(code)}<span>${esc(code.name)}</span></span>`;

export function nav(p: Project, active?: string) {
  const row = (code: Code) => {
    const count = p.passages.filter((h) => h.code === code.id).length;
    return `<div class="item ${code.parent ? 'sub' : ''} ${code.id === active ? 'chosen' : ''}">
      <button data-act="filter" data-id="${code.id}" aria-pressed="${code.id === active}">${dot(code)}
        <span class="clip">${esc(code.name)}</span><small>${count}</small>
      </button>
      ${control('code', 'Edit ' + code.name, 'Ellipsis', code.id)}
    </div>`;
  };
  return `<div class="mobile panel-title">Project ${control('dismiss', 'Close panel', 'X')}</div>
    <h2>Documents <small>${p.docs.length}</small>${control('document', 'Add document', 'Plus')}</h2>
    ${
      p.docs
        .map(
          (d) => `<div class="item ${d.id === p.current ? 'selected' : ''}">
        <button data-act="open" data-id="${d.id}" ${d.id === p.current ? 'aria-current="true"' : ''}>
        ${icon('FileText')}<span class="clip">${esc(d.name)}</span></button>
      </div>`,
        )
        .join('') || '<button class="link" data-act="document">Add a document</button>'
    }
    <hr/>
    <h2>Codes <small>${p.codes.length}</small>${control('code', 'Add code', 'Plus')}</h2>
    ${
      p.codes
        .filter((c) => !c.parent)
        .map(
          (c) =>
            row(c) +
            p.codes
              .filter((s) => s.parent === c.id)
              .map(row)
              .join(''),
        )
        .join('') || '<button class="link" data-act="code">Create your first code</button>'
    }
    <div class="spacer"></div>
    <button class="local" data-act="projects">${icon('FolderPlus')} Manage projects</button>`;
}

// Split at boundaries so overlapping codes share the same original text offsets.
export function annotated(doc: Source, marks: Passage[], codes: Code[]) {
  const points = new Set([0, doc.text.length]);
  for (const m of marks) {
    points.add(m.start);
    points.add(m.end);
  }
  const questions = Array.from(doc.text.matchAll(/^[^\n?]{1,110}\?$/gm));
  for (const q of questions) {
    points.add(q.index);
    points.add(q.index + q[0].length);
  }
  const bounds = [...points].sort((a, b) => a - b);
  const byId = new Map(codes.map((c) => [c.id, c]));
  const events = new Map<number, Passage[]>();
  for (const m of marks) events.set(m.start, [...(events.get(m.start) ?? []), m]);
  let active: Passage[] = [];
  return bounds
    .slice(0, -1)
    .map((start, i) => {
      const end = bounds[i + 1];
      active = active.filter((m) => m.end > start).concat(events.get(start) ?? []);
      let html = esc(doc.text.slice(start, end));
      if (questions.some((q) => start >= q.index && end <= q.index + q[0].length))
        html = '<strong>' + html + '</strong>';
      if (!active.length) return html;
      const tags = active.map((m) => byId.get(m.code)!);
      const paint = tags
        .map(
          (c, j) =>
            `color-mix(in srgb, ${c.color} var(--wash), transparent) ${(100 * j) / tags.length}% ${(100 * (j + 1)) / tags.length}%`,
        )
        .join(', ');
      return `<mark data-marks="${active.map((m) => m.id).join(' ')}" title="${esc(tags.map((c) => c.name).join(', '))}" style="background:linear-gradient(to bottom, ${paint})">${html}</mark>`;
    })
    .join('');
}

export function reader(p: Project, doc: Source) {
  const marks = p.passages.filter((h) => h.doc === doc.id);
  const words = doc.text.trim().split(/\s+/).length;
  return `<article>
    <div class="eyebrow">${doc.sample ? 'Sample interview' : 'Document'} · ${words} ${words === 1 ? 'word' : 'words'}
      ${control('document', 'Manage document', 'Ellipsis', doc.id)}
    </div>
    <h1>${esc(doc.name)}</h1>
    <div class="hint">${icon('Highlighter')} Select text to apply a code.
      <button data-act="inspector" class="link compact">Passages (${marks.length})</button>
    </div>
    <div id="transcript" tabindex="0">${annotated(doc, marks, p.codes)}</div>
  </article>`;
}

export function inspector(p: Project, filter?: Code, focus?: string) {
  const items = p.passages
    .filter((h) => (filter ? h.code === filter.id : h.doc === p.current))
    .sort((a, b) =>
      a.doc === b.doc
        ? a.start - b.start
        : p.docs.findIndex((d) => d.id === a.doc) - p.docs.findIndex((d) => d.id === b.doc),
    );
  return `<div class="panel-title">Coded passages <small>${items.length}</small>
    <button class="compact icon" aria-label="Close panel" data-act="dismiss">${icon('X')}</button></div>
    ${
      filter
        ? `<div class="filter">${tag(filter)}${control('clear', 'Clear filter', 'X')}</div>
      <p>${esc(filter.description)}</p><small>Across all documents</small>`
        : '<small>In this document</small>'
    }
    <ol>${items
      .map((h) => {
        const code = p.codes.find((c) => c.id === h.code)!;
        const source = p.docs.find((d) => d.id === h.doc)!;
        return `<li data-passage="${h.id}" class="${focus === h.id ? 'focus' : ''}">
        <button data-act="jump" data-id="${h.id}">
          ${filter ? `<span class="clip">${esc(source.name)}</span>` : tag(code)}
          <span class="quote">${esc(quote(source, h))}</span>
        </button>
        ${control('unmark', 'Remove highlight', 'X', h.id)}
      </li>`;
      })
      .join('')}</ol>
    ${items.length ? '' : '<p>Select text in a document and choose a code to collect passages here.</p>'}`;
}
