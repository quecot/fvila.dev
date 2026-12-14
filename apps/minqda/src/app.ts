import {
  addPassage,
  colors,
  emptyProject,
  fromBackup,
  id,
  initial,
  removeCode,
  removeSource,
  sample,
  type Workspace,
  type Project,
} from './lib/model';
import { Conflict, openDB, workspace } from './lib/storage';
import { download, readDocument, workbook } from './lib/files';
import { control, dot, esc, icon, icons, inspector, nav, reader } from './lib/view';

const el = (name: string) => document.getElementById(name)!;
const dialog = el('dialog') as HTMLDialogElement;
const main = el('main');
const panel = el('inspector');
const palette = el('selection');
let state: Workspace;
let db: IDBDatabase | undefined;
let filter: string | undefined;
let focus: string | undefined;
let selection: { start: number; end: number; doc: string } | undefined;
let status = '';
let pending = Promise.resolve();
let failed = false;
let timer: ReturnType<typeof setTimeout>;
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  dark = (localStorage.getItem('minqda-theme') ?? (dark ? 'dark' : 'light')) === 'dark';
} catch {}
const current = () => state.projects.find((p) => p.id === state.active);
const source = () => current()?.docs.find((d) => d.id === current()?.current);
const closePanels = () => delete document.body.dataset.panel;
const compact = () => matchMedia('(max-width: 1100px)').matches;
const toggleTheme = () => {
  document.documentElement.classList.toggle('dark', dark);
  el('theme').innerHTML = icon(dark ? 'Sun' : 'Moon');
};
for (const button of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  button.insertAdjacentHTML('afterbegin', icon(button.dataset.icon as keyof typeof icons));
}
toggleTheme();

function notify(text: string) {
  clearTimeout(timer);
  el('notice').textContent = text;
  el('notice').hidden = false;
  timer = setTimeout(() => (el('notice').hidden = true), 3500);
}
function storageStatus(label: string) {
  status = label;
  el('storage').classList.toggle('warning', failed);
  el('storage').title = label;
  el('storage').innerHTML =
    icon(failed ? 'TriangleAlert' : label === 'Saved in this browser' ? 'Check' : 'Database') +
    `<span>${label}</span>`;
  document.body.classList.toggle('unsafe', failed);
}
function unavailable(error: unknown) {
  failed = true;
  storageStatus(error instanceof Conflict ? 'Changed in another tab' : 'Temporary session');
  el('warning').hidden = false;
  el('warning').textContent =
    (error instanceof Conflict ? 'Another tab saved changes.' : 'Browser storage unavailable.') +
    ' Changes here are unsaved. Export a backup before leaving.';
}
function save() {
  if (!db || failed) return;
  storageStatus('Saving…');
  const copy = structuredClone(state);
  pending = pending
    .then(async () => {
      if (failed) return;
      copy.revision = state.revision;
      const next = await workspace(db!, copy);
      state.revision = next.revision;
      storageStatus('Saved in this browser');
    })
    .catch(unavailable);
}
function clearSelection() {
  selection = undefined;
  palette.hidden = true;
  window.getSelection()?.removeAllRanges();
}
function refresh(reset = false) {
  const p = current();
  const doc = source();
  const scroll = main.scrollTop;
  const navScroll = el('sidebar').scrollTop;
  clearSelection();
  el('project').innerHTML =
    icon('Folder') +
    `<span class="clip">${esc(p?.name ?? 'Projects')}</span>` +
    (p?.sample ? '<small class="sample">Sample</small>' : '') +
    icon('ChevronDown');
  el('export').hidden = !p;
  el('sidebar').innerHTML = p ? nav(p, filter) : '';
  el('sidebar').scrollTop = navScroll;
  panel.innerHTML = p
    ? inspector(
        p,
        p.codes.find((c) => c.id === filter),
        focus,
      )
    : '';
  main.innerHTML =
    p && doc
      ? reader(p, doc)
      : `<div class="empty">${icon('BookOpen')}<h1>${p ? 'Add a document' : 'Open a project'}</h1>
    <p>${p ? 'Paste text or import a file to start coding.' : 'Try the sample interviews or start your own project.'}</p>
    <button data-act="${p ? 'document' : 'sample'}" class="primary">${p ? 'Add document' : 'Open sample project'}</button>
    <button data-act="${p ? 'projects' : 'project'}">${p ? 'Manage projects' : 'New project'}</button></div>`;
  main.scrollTop = reset ? 0 : scroll;
}
function commit(reset = false) {
  dialog.close();
  closePanels();
  focus = undefined;
  refresh(reset);
  save();
}
function openProject(p: Project, add = false) {
  if (add) state.projects.push(p);
  state.active = p.id;
  filter = undefined;
  commit(true);
}

function modal(
  title: string,
  body: string,
  submit?: string,
  action?: (form: FormData) => void | Promise<void>,
) {
  clearSelection();
  closePanels();
  dialog.innerHTML = `<form><div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>
    ${control('close', 'Close', 'X')}</div>${body}<div role="alert" id="error"></div>
    ${
      submit
        ? `<div class="actions"><button type="button" data-act="close">Cancel</button>
      <button class="primary" type="submit">${submit}</button></div>`
        : ''
    }</form>`;
  const form = dialog.querySelector('form')!;
  form.querySelectorAll('button[data-act]').forEach((b) => b.setAttribute('type', 'button'));
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!action || form.dataset.saving) return;
    form.dataset.saving = 'true';
    const preventClose = (event: Event) => event.preventDefault();
    dialog.addEventListener('cancel', preventClose);
    const close = form.querySelectorAll<HTMLButtonElement>('button[data-act="close"]');
    close.forEach((b) => (b.disabled = true));
    const btn = form.querySelector('button[type=submit]') as HTMLButtonElement;
    btn.disabled = true;
    const old = btn.textContent;
    btn.textContent = 'Working…';
    try {
      await action(new FormData(form));
    } catch (error) {
      const alert = form.querySelector('[role=alert]')!;
      alert.textContent = error instanceof Error ? error.message : 'Unable to complete this action.';
    } finally {
      dialog.removeEventListener('cancel', preventClose);
      close.forEach((b) => (b.disabled = false));
      delete form.dataset.saving;
      btn.disabled = false;
      btn.textContent = old;
    }
  };
  if (!dialog.open) dialog.showModal();
  dialog.querySelector<HTMLInputElement>('[autofocus]')?.focus();
}
function field(value = '', required = true) {
  return `<label>Name<input name="name" autofocus maxlength="120" ${required ? 'required' : ''} value="${esc(value)}"></label>`;
}
const value = (form: FormData, k: string) => String(form.get(k) ?? '').trim();
const requiredName = (form: FormData) => {
  const name = value(form, 'name');
  if (!name) throw new Error('Enter a name.');
  return name;
};
const danger = (act: string, key: string, label: string) =>
  `<button data-act="${act}" class="danger" data-id="${key}">${icon('Trash2')}${label}</button>`;

function projects() {
  modal(
    'Your projects',
    `<div class="project-list">${state.projects
      .map(
        (p) =>
          `<div class="item"><button data-act="switch" data-id="${p.id}">${icon('Folder')}
      <span class="clip">${esc(p.name)}</span>${state.active === p.id ? icon('Check') : ''}</button>
      ${control('project', 'Edit project', 'Pencil', p.id)}</div>`,
      )
      .join('')}</div>
    <button class="primary" data-act="project">${icon('Plus')} New project</button>
    <button data-act="restore">${icon('Upload')} Import project backup</button>
    <button data-act="sample">${icon('RotateCcw')} ${state.projects.some((p) => p.sample) ? 'Add fresh sample copy' : 'Add sample project'}</button>
    <p>Projects stay in this browser. Export backups before switching devices or clearing site data.</p>`,
  );
}
function editProject(key: string) {
  const p = state.projects.find((x) => x.id === key);
  modal(
    p ? 'Edit project' : 'New project',
    field(p?.name) + (p ? danger('delete-project', key, 'Delete project') : ''),
    p ? 'Save' : 'Create project',
    (form) => {
      if (p) {
        p.name = requiredName(form);
        commit();
      } else openProject(emptyProject(requiredName(form)), true);
    },
  );
}
function editDocument(p: Project, key: string) {
  const doc = p.docs.find((d) => d.id === key);
  if (doc) {
    modal(
      'Manage document',
      field(doc.name) + danger('delete-doc', key, 'Delete document'),
      'Save',
      (form) => {
        doc.name = requiredName(form);
        commit();
      },
    );
    return;
  }
  modal(
    'Add document',
    `<label>Import from this device<input name="file" type="file" accept=".txt,.md,.pdf,.docx"></label>
    <small>TXT, Markdown, DOCX or PDF with selectable text</small>
    <label>Or paste text<textarea rows="6" name="text" placeholder="Paste a transcript or notes…"></textarea></label>${field('', false)}`,
    'Add document',
    async (form) => {
      const file = form.get('file') as File;
      let text = value(form, 'text');
      if (file.name && text) throw new Error('Choose a file or paste text, one at a time.');
      if (file.name) {
        try {
          text = await readDocument(file);
        } catch {
          throw new Error('Cannot read this file. Try an unlocked text document or paste the text.');
        }
      }
      if (!text) throw new Error('Add a file with readable text or paste some text.');
      const name = value(form, 'name') || file.name.replace(/\.[^.]+$/, '') || 'Untitled document';
      if (!dialog.open || current() !== p || !dialog.querySelector('form[data-saving]')) return;
      const d = { id: id(), name, text };
      p.docs.push(d);
      p.current = d.id;
      filter = undefined;
      commit(true);
    },
  );
}
function editCode(p: Project, key: string) {
  const c = p.codes.find((c) => c.id === key);
  const color = c?.color ?? colors[p.codes.length % colors.length];
  const parents = p.codes.filter((x) => !x.parent && x.id !== key);
  const canNest = !c || !p.codes.some((x) => x.parent === key);
  modal(
    c ? 'Edit code' : 'New code',
    field(c?.name) +
      `<label>Description<textarea name="description" rows="2">${esc(c?.description ?? '')}</textarea></label>
    <label>Color<input type="color" name="color" value="${color}"></label>
    <div class="swatches">${colors.map((hex) => `<button data-act="color" data-id="${hex}" aria-label="Choose ${hex}" style="background:${hex}"></button>`).join('')}</div>
    ${
      parents.length && canNest
        ? `<label>Parent code<select name="parent"><option value="">None</option>
      ${parents.map((x) => `<option value="${x.id}" ${c?.parent === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
      </select></label>`
        : ''
    }${c ? danger('delete-code', key, 'Delete code') : ''}`,
    c ? 'Save' : 'Create code',
    (form) => {
      const data = {
        name: requiredName(form),
        description: value(form, 'description'),
        color: value(form, 'color'),
        parent: value(form, 'parent') || undefined,
      };
      if (c) Object.assign(c, data);
      else p.codes.push({ id: id(), ...data });
      commit();
    },
  );
}

function askDelete(act: string, key: string) {
  const p = current();
  const item =
    act === 'delete-project'
      ? state.projects.find((x) => x.id === key)
      : act === 'delete-doc'
        ? p?.docs.find((d) => d.id === key)
        : p?.codes.find((c) => c.id === key);
  if (!item) return;
  const scope =
    act === 'delete-project'
      ? 'its documents, codes and highlights'
      : act === 'delete-doc'
        ? 'its text and highlights'
        : 'its subcodes and highlights';
  modal(
    'Delete “' + item.name + '”?',
    `<p>This permanently removes ${scope} from this browser.</p>`,
    'Delete',
    () => {
      if (act === 'delete-project') {
        state.projects = state.projects.filter((x) => x.id !== key);
        if (state.active === key) state.active = state.projects[0]?.id;
      } else if (p && act === 'delete-doc') removeSource(p, key);
      else if (p) removeCode(p, key);
      filter = undefined;
      commit(true);
    },
  );
}

function trackSelection() {
  const s = window.getSelection();
  const text = document.getElementById('transcript');
  const doc = source();
  const p = current();
  if (
    !s?.rangeCount ||
    s.isCollapsed ||
    !text ||
    !doc ||
    !p ||
    !text.contains(s.anchorNode) ||
    !text.contains(s.focusNode)
  ) {
    palette.hidden = true;
    selection = undefined;
    return;
  }
  const range = s.getRangeAt(0);
  const before = range.cloneRange();
  before.selectNodeContents(text);
  before.setEnd(range.startContainer, range.startOffset);
  const raw = range.toString();
  if (!raw.trim()) {
    palette.hidden = true;
    selection = undefined;
    return;
  }
  const start = before.toString().length + raw.length - raw.trimStart().length;
  selection = { doc: doc.id, start, end: start + raw.trim().length };
  palette.innerHTML = `<strong>Apply code</strong>${
    p.codes
      .map(
        (c) =>
          `<button data-act="apply" data-id="${c.id}">${dot(c)}<span class="clip">${esc(c.name)}</span></button>`,
      )
      .join('') || '<button data-act="code">Create a code</button>'
  }${control('cancel-selection', 'Cancel selection', 'X')}`;
  palette.hidden = false;
}
document.addEventListener('selectionchange', trackSelection);
palette.addEventListener('mousedown', (e) => e.preventDefault());

function applyCode(p: Project, key: string) {
  if (!selection) return;
  const { doc, start, end } = selection;
  if (addPassage(p, doc, key, start, end)) {
    filter = undefined;
    commit();
    notify('Passage coded');
  } else notify('This passage already has that code.');
}
function jump(p: Project, key: string) {
  const h = p.passages.find((x) => x.id === key);
  if (!h) return;
  const next = p.current !== h.doc;
  p.current = h.doc;
  closePanels();
  focus = key;
  const scroll = panel.scrollTop;
  refresh(next);
  if (next) save();
  panel.scrollTop = scroll;
  const hit = main.querySelector<HTMLElement>(`[data-marks~="${key}"]`);
  hit?.scrollIntoView({ block: 'center' });
  hit?.classList.add('focused');
}
function removeMark(p: Project, key: string) {
  const h = p.passages.find((x) => x.id === key);
  if (!h) return;
  modal(
    'Remove highlight?',
    `<p>Remove the code “${esc(p.codes.find((c) => c.id === h.code)!.name)}” from this passage? The original text will stay intact.</p>`,
    'Remove',
    () => {
      p.passages = p.passages.filter((x) => x.id !== key);
      commit();
    },
  );
}

document.addEventListener('keydown', (e) => {
  if (dialog.open) return;
  if (e.key === 'Escape') {
    closePanels();
    clearSelection();
  }
  if (e.shiftKey && e.key.toLowerCase() === 'e' && selection) {
    const p = current();
    if (p?.codes.length) {
      e.preventDefault();
      applyCode(p, filter ?? p.codes[0].id);
    }
  }
});
document.addEventListener('click', async (event) => {
  if (!state || !(event.target instanceof Element)) return;
  const p = current();
  const mark = event.target.closest<HTMLElement>('[data-marks]');
  if (mark && p && !window.getSelection()?.toString()) {
    const keys = mark.dataset.marks!.split(' ');
    focus = keys[(keys.indexOf(focus ?? '') + 1) % keys.length];
    filter = undefined;
    panel.innerHTML = inspector(p, undefined, focus);
    el('sidebar').innerHTML = nav(p);
    if (compact()) document.body.dataset.panel = 'inspector';
    panel.querySelector('.focus')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  const button = event.target.closest<HTMLElement>('[data-act]');
  if (!button) return;
  const { act, id: key = '' } = button.dataset;
  switch (act) {
    case 'theme':
      dark = !dark;
      toggleTheme();
      try {
        localStorage.setItem('minqda-theme', dark ? 'dark' : 'light');
      } catch {}
      return;
    case 'storage':
      modal(
        status,
        '<p>Minqda keeps your projects in this browser on this device. Nothing you import or highlight is sent to a server.</p><p>Clearing site data or closing a private session removes those projects. Use Export to keep a copy.</p>',
      );
      return;
    case 'sidebar':
    case 'inspector':
      document.body.dataset.panel = act;
      return;
    case 'dismiss':
      closePanels();
      return;
    case 'close':
      dialog.close();
      return;
    case 'projects':
      projects();
      return;
    case 'switch':
      openProject(state.projects.find((x) => x.id === key)!);
      return;
    case 'project':
      editProject(key);
      return;
    case 'sample':
      openProject(sample(), true);
      return;
    case 'restore':
      modal(
        'Import a backup',
        '<label>Minqda backup<input type="file" name="backup" accept=".json" required></label><p>This adds a separate project and keeps your current work.</p>',
        'Import',
        async (form) => {
          const file = form.get('backup') as File;
          let project: Project;
          try {
            project = fromBackup(JSON.parse(await file.text()));
          } catch {
            throw new Error('Choose a valid Minqda project backup.');
          }
          if (dialog.open && dialog.querySelector('form[data-saving]')) openProject(project, true);
        },
      );
      return;
    case 'delete-project':
    case 'delete-doc':
    case 'delete-code':
      askDelete(act, key);
      return;
    case 'cancel-selection':
      clearSelection();
      return;
  }
  if (!p) return;
  switch (act) {
    case 'open':
      p.current = key;
      filter = undefined;
      commit(true);
      break;
    case 'document':
      editDocument(p, key);
      break;
    case 'code':
      editCode(p, key);
      break;
    case 'color':
      dialog.querySelector<HTMLInputElement>('input[type=color]')!.value = key;
      break;
    case 'filter':
    case 'clear':
      filter = key && filter !== key ? key : undefined;
      focus = undefined;
      refresh();
      if (compact() && act === 'filter') document.body.dataset.panel = 'inspector';
      break;
    case 'apply':
      applyCode(p, key);
      break;
    case 'jump':
      jump(p, key);
      break;
    case 'unmark':
      removeMark(p, key);
      break;
    case 'export':
      modal(
        'Export project',
        `<p>${esc(p.name)} · ${p.docs.length} documents · ${p.passages.length} passages</p>
        <button class="primary" data-act="backup">${icon('Download')} Project backup (.json)</button>
        <small>Includes the full text, codes and highlights. Import it from Manage projects.</small>
        <button class="secondary" data-act="excel">${icon('Download')} Analysis (.xlsx)</button>
        <small>Shared document counts and a list of coded passages.</small>`,
      );
      break;
    case 'backup':
      download(p.name + '.minqda.json', new Blob([JSON.stringify(p)], { type: 'application/json' }));
      dialog.close();
      break;
    case 'excel': {
      button.textContent = 'Preparing workbook…';
      try {
        download(p.name + '.xlsx', await workbook(p));
        dialog.close();
      } catch {
        button.textContent = 'Retry Excel export';
        el('error').textContent = 'Export failed. Save a project backup instead.';
      }
      break;
    }
  }
});

async function start() {
  try {
    db = await openDB();
    state = await workspace(db);
    storageStatus('Saved in this browser');
    db.onversionchange = () => {
      db?.close();
      unavailable(null);
    };
  } catch (error) {
    state = initial();
    unavailable(error);
  }
  refresh(true);
}
void start();
