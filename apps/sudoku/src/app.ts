import { candidates } from './lib/engine';
import { bit, digits, move, related, saveKey, Session, type EditMode } from './lib/session';

function load() {
  try { return new Session(localStorage.getItem(saveKey), localStorage.getItem('state')); }
  catch { return new Session(); }
}
const session = load();
function save() {
  try { localStorage.setItem(saveKey, session.serialize()); }
  catch { /* Storage can be unavailable in private browsing. */ }
}

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string) => get<HTMLButtonElement>(id);
const cells = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cell]'), el => ({
  el, number: el.querySelector<HTMLElement>('.number')!, notes: el.querySelector<HTMLElement>('.marks')!,
  center: el.querySelector<HTMLElement>('.centers')!,
}));
const keys = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-digit]'), el => ({
  el, dots: el.querySelectorAll('i'),
}));
const board = get('board');
const guide = get<HTMLDialogElement>('guide');
const scrub = get<HTMLInputElement>('scrub');
const play = button('play');
const speed = button('speed');
const speeds = [1, 2, 4, 0.5];
let dragged = false;
let rate = 0;
let tool: EditMode = 'value';
let held: EditMode = 'value';
let selection = new Set([session.selected]);
let gesture: { id: number; last: number; bounds: DOMRect; prior: Set<number>; active: number; remove: boolean } | null = null;
let following = !!session.step;
let playing = false;
let timer = 0;
let pointer: number | null = null;

function position() {
  return following && session.latest ? session.latest.index : session.selected;
}
function selected() {
  return following ? new Set([position()]) : selection;
}
function mode(event?: KeyboardEvent | MouseEvent): EditMode {
  if (event?.metaKey || event?.ctrlKey) return 'center';
  if (event?.shiftKey) return 'corner';
  return held === 'value' ? tool : held;
}
function updateTool() {
  button('pencil').setAttribute('aria-pressed', String(mode() === 'corner'));
  button('center').setAttribute('aria-pressed', String(mode() === 'center'));
}

function updateText(node: Element, text: string) {
  if (node.textContent !== text) node.textContent = text;
}

// Keep pencil marks in place as the solver temporarily changes the available digits.
const notesOf = (mask: number) => digits.filter(d => mask & bit(d));
function showNotes(node: HTMLElement, mask: number, automatic: boolean) {
  const key = (automatic ? 'auto' : '') + mask;
  if (node.dataset.mask === key) return;
  node.dataset.mask = key;
  node.classList.toggle('automatic', automatic);
  node.classList.toggle('dense', !automatic && notesOf(mask).length > 6);
  node.replaceChildren();
  if (!mask) return;
  if (automatic) {
    for (const n of digits) {
      const cell = document.createElement('span');
      if (mask & bit(n)) cell.textContent = String(n);
      node.append(cell);
    }
  } else {
    const list = notesOf(mask);
    const split = Math.max(2, Math.ceil(list.length / 2));
    for (const line of [list.slice(0, split), list.slice(split)]) {
      if (!line.length) continue;
      const group = document.createElement('span');
      for (const n of line) {
        const mark = document.createElement('span');
        mark.textContent = String(n);
        group.append(mark);
      }
      node.append(group);
    }
  }
}
function showCenter(node: HTMLElement, mask: number, together: boolean) {
  const list = notesOf(mask).join('');
  const split = Math.ceil(list.length / 2);
  node.classList.toggle('dense', list.length > 5);
  node.classList.toggle('together', !!mask && together);
  updateText(node, list.length > 5 ? list.slice(0, split) + '\n' + list.slice(split) : list);
}

function render(animate = false) {
  const { values, errors, marks, centers, guesses, solved } = session.view();
  const group = selected();
  const multiple = group.size > 1;
  const active = position();
  const latest = session.latest;
  const current = values[active];
  const completed = solved && !session.length;
  const showSearch = following && latest && !solved;
  board.classList.toggle('success', solved && !board.classList.contains('done') && animate);
  board.classList.toggle('done', solved);

  const occupied = Array<number>(10).fill(0);
  for (const [i, {el, number, notes, center}] of cells.entries()) {
    const selected = group.has(i);
    const value = values[i];
    const given = session.given(i);
    const mistake = errors.has(i);
    const peer = !multiple && related(active, i);
    const withdraw = !!showSearch && selected && latest?.kind === 'backtrack';
    const changed = number.textContent !== (value ? String(value) : '');
    const automatic = !!showSearch && peer && !value && !marks[i] && !centers[i] && !withdraw;
    const mask = automatic ? candidates(values, i).reduce((m, d) => m | bit(d), 0) : marks[i];
    if (value) occupied[value] |= 1 << (Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3));
    if (changed) updateText(number, value ? String(value) : '');
    showNotes(notes, withdraw ? 0 : mask, automatic);
    showCenter(center, withdraw ? 0 : centers[i], !!mask);
    el.classList.toggle('peer', peer);
    el.classList.toggle('same', !multiple && !!value && current === value);
    el.classList.toggle('given', given);
    el.classList.toggle('mistake', mistake);
    el.classList.toggle('guess', !solved && guesses.has(i));
    el.classList.toggle('withdraw', withdraw);
    el.classList.toggle('arrive', animate && changed && !!value && !given && !solved);
    el.tabIndex = active === i ? 0 : -1;
    el.setAttribute('aria-selected', String(selected));
    el.setAttribute('aria-readonly', String(given));
    if (mistake) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    let label = 'Row ' + (Math.floor(i / 9) + 1) + ', column ' + (i % 9 + 1);
    label += value ? ', ' + value + (given ? ', given' : '') : ', empty';
    if (mistake) label += ', duplicate';
    if (mask && !withdraw) label += (automatic ? ', possible ' : ', notes ') + digits.filter(d => mask & bit(d)).join(', ');
    if (centers[i] && !withdraw) label += ', center notes ' + notesOf(centers[i]).join(', ');
    el.setAttribute('aria-label', label);
  }

  for (const [i, {el, dots}] of keys.entries()) {
    const n = i + 1;
    const mask = mode() === 'center' ? centers[active] : marks[active];
    el.classList.toggle('current', n === current || (mode() !== 'value' && !!(mask & bit(n))));
    el.classList.toggle('complete', occupied[n] === 511 && !errors.size);
    el.setAttribute('aria-label', (mode() === 'center' ? 'Toggle center note ' : mode() === 'corner' ? 'Toggle note ' : 'Enter ') + n);
    dots.forEach((dot, b) => dot.classList.toggle('filled', !!(occupied[n] & (1 << b))));
  }

  button('undo').disabled = !session.canUndo;
  button('redo').disabled = !session.canRedo;
  button('erase').disabled = !Array.from(group).some(i => !session.given(i) && (values[i] || marks[i] || centers[i]));
  button('reset').disabled = !session.started;
  updateTool();
  button('previous').disabled = !session.step;
  button('next').disabled = session.step >= session.length;
  play.disabled = session.impossible;
  play.dataset.mode = completed ? 'new' : playing ? 'pause' : 'play';
  updateText(play.querySelector('span')!, completed ? 'New puzzle' : playing ? 'Pause' :
    solved ? 'Replay' : session.step ? 'Resume' : 'Solve');

  scrub.disabled = !session.length;
  scrub.max = String(session.length || 1);
  scrub.value = String(session.step);
  scrub.setAttribute('aria-valuetext', 'Step ' + session.step + ' of ' + session.length);
  get('fill').style.width = (completed ? 100 : session.step / (session.length || 1) * 100) + '%';
  get('steps').hidden = !session.length;
  updateText(get('step'), String(session.step));
  updateText(get('count'), String(session.length));
  let type = '', label = '';
  if (session.impossible) {
    type = 'alert';
    const conflict = errors.has(active) ? active : errors.values().next().value;
    label = conflict === undefined ? 'No solution' : 'Duplicate ' + values[conflict];
  } else if (solved) {
    type = 'done';
    label = 'Solved';
  } else if (latest && following && latest.kind !== 'place') {
    type = latest.kind;
    label = latest.kind === 'backtrack' ? 'Backtrack' : 'Trying ' + latest.value;
  }
  get('event').dataset.type = type;
  updateText(get('event-label'), label);
  if (!playing && pointer === null && !gesture) {
    const status = session.step && following && !solved ? 'Step ' + session.step + '. ' + cells[active].el.getAttribute('aria-label') : '';
    updateText(get('announce'), [label, status, multiple ? group.size + ' squares selected' : ''].filter(Boolean).join('. '));
  }
  if (!playing && pointer === null && !gesture) save();
}

function stop() {
  window.clearTimeout(timer);
  playing = false;
}

function focusSquare() {
  const square = cells[position()].el;
  if (document.activeElement !== square) square.focus({ preventScroll: true });
}
function select(i: number, focus = false, extend = false) {
  stop();
  selection = extend ? selected().add(i) : new Set([i]);
  session.select(i);
  following = false;
  render();
  if (focus) focusSquare();
}
function enter(n: number, kind = mode()) {
  stop();
  selection = selected();
  session.select(position());
  following = false;
  session.editMany(selection, n, kind);
  render(true);
}
function change(what: 'undo' | 'redo' | 'reset' | 'next') {
  stop();
  if (what === 'reset' || what === 'next') tool = 'value';
  session[what]();
  selection = new Set([session.selected]);
  following = !!session.step;
  render();
}
function notes(kind: EditMode, focus = true) {
  stop();
  selection = selected();
  session.select(position());
  following = false;
  tool = tool === kind ? 'value' : kind;
  render();
  if (focus) focusSquare();
}
function seek(step: number) {
  stop();
  session.seek(step);
  following = true;
  render(pointer === null);
}
function schedule() {
  const duration = Math.min(200, Math.max(22, 26000 / session.length));
  const wait = session.latest?.kind === 'place' ? duration : Math.max(110, duration * 1.65);
  timer = window.setTimeout(advance, wait / speeds[rate]);
}
function advance() {
  if (!playing) return;
  session.seek(session.step + 1);
  if (session.step >= session.length) stop();
  render(true);
  if (playing) schedule();
}
function toggle() {
  if (playing) { stop(); render(); return; }
  if (session.impossible || pointer !== null) return;
  if (!session.length) { change('next'); return; }
  if (session.step === session.length) session.seek(0);
  following = playing = true;
  advance();
}

for (const [i, {el}] of cells.entries()) el.addEventListener('click', e => {
  if (e.detail && dragged) { dragged = false; return; }
  select(i, false, e.shiftKey || e.metaKey || e.ctrlKey);
});
for (const [i, {el}] of keys.entries()) el.addEventListener('click', e => enter(i + 1, mode(e)));
button('new').addEventListener('click', () => change('next'));
button('reset').addEventListener('click', () => change('reset'));
button('undo').addEventListener('click', () => change('undo'));
button('redo').addEventListener('click', () => change('redo'));
button('erase').addEventListener('click', () => enter(0));
// Keep Tab/Space navigation on the toolbar until the first digit is typed.
button('pencil').addEventListener('click', e => notes('corner', e.detail > 0));
button('center').addEventListener('click', e => notes('center', e.detail > 0));
button('previous').addEventListener('click', () => seek(session.step - 1));
button('next').addEventListener('click', () => seek(session.step + 1));
play.addEventListener('click', toggle);
speed.addEventListener('click', () => {
  rate = (rate + 1) % speeds.length;
  const label = speeds[rate] + '×';
  updateText(speed.querySelector('span')!, label);
  speed.setAttribute('aria-label', 'Playback speed, ' + label);
  if (playing) { window.clearTimeout(timer); schedule(); }
});

// Keep every square crossed between two pointer events, even on a quick diagonal.
function traceSquare(to: number) {
  if (!gesture) return;
  const from = gesture.last;
  const dx = to % 9 - from % 9;
  const dy = Math.floor(to / 9) - Math.floor(from / 9);
  const distance = Math.max(Math.abs(dx), Math.abs(dy));
  for (let k = 1; k <= distance; k++) {
    const i = from + Math.round(k * dx / distance) + Math.round(k * dy / distance) * 9;
    if (gesture.remove) {
      if (selection.size > 1) selection.delete(i);
    } else selection.add(i);
  }
  gesture.last = to;
  session.select(selection.has(to) ? to : Array.from(selection).at(-1)!);
}
function track(event: PointerEvent) {
  if (!gesture || event.pointerId !== gesture.id) return;
  const { left, top, width, height } = gesture.bounds;
  if (width <= 0 || height <= 0) return;
  const cell = (fraction: number) => Math.min(8, Math.max(0, Math.floor(fraction * 9)));
  const to = cell((event.clientX - left) / width) + 9 * cell((event.clientY - top) / height);
  if (to === gesture.last) return;
  traceSquare(to);
  render();
}
board.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || pointer !== null || gesture) return;
  const target = (event.target as Element).closest<HTMLElement>('[data-cell]');
  if (!target) return;
  event.preventDefault();
  stop();
  const start = Number(target.dataset.cell);
  const extend = event.shiftKey || event.metaKey || event.ctrlKey;
  const prior = selected();
  const remove = extend && prior.has(start) && prior.size > 1;
  gesture = { id: event.pointerId, last: start, bounds: board.getBoundingClientRect(), prior, active: position(), remove };
  selection = new Set(extend ? prior : []);
  if (remove) selection.delete(start);
  else selection.add(start);
  following = false;
  dragged = true;
  board.setPointerCapture(event.pointerId);
  board.classList.add('dragging');
  traceSquare(start);
  render();
  focusSquare();
});
board.addEventListener('pointermove', track);
function finishSelection(event?: PointerEvent) {
  if (!gesture || (event && gesture.id !== event.pointerId)) return;
  if (event?.type === 'pointerup') track(event);
  else {
    selection = gesture.prior;
    session.select(gesture.active);
  }
  gesture = null;
  board.classList.remove('dragging');
  render();
  if (board.contains(document.activeElement)) focusSquare();
}
board.addEventListener('pointerup', finishSelection);
board.addEventListener('pointercancel', finishSelection);
board.addEventListener('lostpointercapture', finishSelection);

// Native range for keyboard and assistive tech. Grab the track anywhere with a finger.
function drag(x: number) {
  const { left, width } = scrub.getBoundingClientRect();
  const thumb = parseFloat(getComputedStyle(scrub).getPropertyValue('--thumb')) || 13;
  if (width <= thumb) return;
  const target = Math.round((x - left - thumb / 2) / (width - thumb) * session.length);
  if (target !== session.step || playing) seek(target);
}
scrub.addEventListener('pointerdown', event => {
  if (scrub.disabled || gesture || pointer !== null || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  pointer = event.pointerId;
  scrub.setPointerCapture(pointer);
  scrub.focus({ preventScroll: true });
  drag(event.clientX);
});
scrub.addEventListener('pointermove', event => {
  if (pointer === event.pointerId) drag(event.clientX);
});
function release(event: PointerEvent) {
  if (pointer !== event.pointerId) return;
  if (event.type === 'pointerup') drag(event.clientX);
  pointer = null;
  render();
}
scrub.addEventListener('pointerup', release);
scrub.addEventListener('pointercancel', release);
scrub.addEventListener('lostpointercapture', release);
scrub.addEventListener('input', () => { if (pointer === null) seek(scrub.valueAsNumber); });

button('help').addEventListener('click', () => {
  stop();
  render();
  guide.showModal();
});
button('close').addEventListener('click', () => guide.close());
guide.addEventListener('click', e => {
  if (e.target !== guide) return;
  const box = guide.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) guide.close();
});

const moves: Record<string, [number, number]> = {
  arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0],
  w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0],
};
function modifiers(event?: KeyboardEvent) {
  const next = event?.metaKey || event?.ctrlKey ? 'center' : event?.shiftKey ? 'corner' : 'value';
  if (held === next) return;
  held = next;
  updateTool();
}
document.addEventListener('keyup', modifiers);
window.addEventListener('blur', () => { modifiers(); finishSelection(); });
document.addEventListener('keydown', event => {
  if (guide.open || event.defaultPrevented || event.isComposing || event.altKey || pointer !== null) return;
  const key = event.key.toLowerCase();
  const target = event.target as HTMLElement;
  if (['shift', 'control', 'meta'].includes(key)) {
    modifiers(event);
    return;
  }
  if (gesture) {
    if (key === 'escape') finishSelection();
    return;
  }
  if (/^[1-9]$/.test(key) || (event.shiftKey && /^Digit[1-9]$/.test(event.code))) {
    if (!event.repeat) {
      enter(Number(/^[1-9]$/.test(key) ? key : event.code.slice(-1)), mode(event));
      focusSquare();
    }
  } else if (event.metaKey || event.ctrlKey) {
    if (key !== 'z' && key !== 'y') return;
    change(event.shiftKey || key === 'y' ? 'redo' : 'undo');
  } else if (target === scrub && (key.startsWith('arrow') || ['home', 'end', 'pageup', 'pagedown'].includes(key))) {
    return;
  } else if (Object.hasOwn(moves, key)) {
    select(move(position(), ...moves[key]), true, event.shiftKey);
  } else if (key === 'home' || key === 'end') {
    select(Math.floor(position() / 9) * 9 + (key === 'end' ? 8 : 0), true);
  } else if (key === 'backspace' || key === 'delete' || key === '0') {
    enter(0);
    focusSquare();
  } else if (key === 'n' || key === 'c') {
    if (!event.repeat) notes(key === 'c' ? 'center' : 'corner');
  } else if (key === ' ' && (!target.closest('button, a') || board.contains(target))) {
    if (!event.repeat) toggle();
  } else if (key === 'escape' && playing) {
    stop();
    render();
  } else if (key === 'escape' && (selection.size > 1 || tool !== 'value')) {
    tool = 'value';
    select(position(), true);
  } else return;
  event.preventDefault();
});

function suspend() {
  stop();
  modifiers();
  finishSelection();
  pointer = null;
  render();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
window.addEventListener('pagehide', suspend);
render();
