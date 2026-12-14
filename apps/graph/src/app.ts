import { compile, limits, path, sample } from './math';
import { similar } from './curves';

const el = (id: string) => document.getElementById(id)!;
const formula = el('formula') as HTMLInputElement;
const modal = el('modal') as HTMLDialogElement;
const graph = el('graph');
const store = 'edgedb-graph:favorites:v1';
let favorites: string[] = [];
try {
  const saved = JSON.parse(localStorage.getItem(store) ?? '[]');
  if (Array.isArray(saved)) favorites = saved.filter((s) => typeof s === 'string' && s.length <= 160);
} catch {
  /* Private session or storage disabled. */
}
const workspace = el('workspace');
let label = '',
  fn = compile('0'),
  radius = 6;
let width = 1,
  height = 1,
  range = limits([0]),
  steps = 1,
  cursor = 0;
const Y = (n: number) => ((range.high - n) / (range.high - range.low)) * height;
const format = (n: number) => Number(n.toPrecision(5)).toString();
function tickStep(span: number, count: number) {
  const target = span / count,
    base = 10 ** Math.floor(Math.log10(target));
  return base * ([1, 2, 2.5, 5, 10].find((v) => v * base >= target) ?? 10);
}
function grid() {
  const dx = tickStep(2 * radius, width / 60),
    dy = tickStep(range.high - range.low, height / 38);
  let lines = '',
    text = '';
  for (let i = -Math.floor(radius / dx); i <= radius / dx; i++) {
    const x = (width * (1 + (i * dx) / radius)) / 2;
    if (i) lines += 'M' + x + ' 0V' + height;
    if (i && x > 16 && x < width - 16)
      text +=
        '<text x="' + x + '" y="' + (Y(0) + 17) + '" text-anchor="middle">' + format(i * dx) + '</text>';
  }
  for (let i = Math.ceil(range.low / dy); i <= range.high / dy; i++) {
    const y = Y(i * dy);
    if (i) lines += 'M0 ' + y + 'H' + width;
    if (y > 8 && y < height - 10)
      text +=
        '<text x="' +
        (width / 2 - 9) +
        '" y="' +
        (i ? y + 4 : y + 17) +
        '" text-anchor="end">' +
        format(i * dy) +
        '</text>';
  }
  // Only generated numbers are used in SVG markup. User input is inserted as text.
  el('grid').innerHTML =
    '<path stroke="#2a4642" d="' +
    lines +
    '"/><path stroke="#60827a" d="M0 ' +
    Y(0) +
    'H' +
    width +
    'M' +
    width / 2 +
    ' 0V' +
    height +
    '"/>' +
    text;
}
function untrace() {
  el('trace').setAttribute('visibility', 'hidden');
  el('readout').textContent = matchMedia('(hover: hover)').matches
    ? 'Move over the graph to trace'
    : 'Touch the graph to trace';
}
function draw() {
  if (!label) return;
  width = graph.clientWidth;
  height = graph.clientHeight;
  if (!width || !height) return;
  steps = 2 * Math.ceil(width);
  const points = sample(fn, radius, steps);
  range = limits(points);
  grid();
  const d = path(points, width, height, range);
  el('curve').setAttribute('d', d);
  el('area').setAttribute(
    'd',
    d.startsWith('M0.00 ') &&
      d.lastIndexOf('M') === 0 &&
      points.every(Number.isFinite) &&
      d.includes('L' + width + '.00 ')
      ? d + 'V' + height + 'H0Z'
      : '',
  );
  el('scale').textContent = 'x ∈ [−' + radius + ', ' + radius + ']';
  el('overlay').setAttribute('d', '');
  graph.setAttribute(
    'aria-label',
    'Graph of ' +
      label +
      ' from −' +
      radius +
      ' to ' +
      radius +
      '. Trace with the left and right arrow keys.',
  );
  graph.setAttribute('aria-valuemin', String(-radius));
  graph.setAttribute('aria-valuemax', String(radius));
  graph.setAttribute('aria-valuenow', '0');
  graph.removeAttribute('aria-valuetext');
  cursor = width / 2;
  untrace();
}
function trace(at: number) {
  cursor = Math.max(0, Math.min(width, at));
  const x = radius * ((cursor * 2) / width - 1),
    value = fn(x),
    y = Y(value);
  el('readout').textContent =
    'x = ' + format(x) + '    y = ' + (Number.isFinite(value) ? format(value) : 'undefined');
  graph.setAttribute('aria-valuenow', format(x));
  graph.setAttribute('aria-valuetext', el('readout').textContent!);
  const marker = el('trace');
  marker.setAttribute('visibility', Number.isFinite(y) && y >= 0 && y <= height ? 'visible' : 'hidden');
  marker.querySelector('path')!.setAttribute('d', 'M' + cursor + ' 0V' + height);
  marker.querySelector('circle')!.setAttribute('cx', String(cursor));
  marker.querySelector('circle')!.setAttribute('cy', String(Number.isFinite(y) ? y : 0));
}
graph.onpointermove = graph.onpointerdown = (e) => {
  if (e.type === 'pointerdown') {
    // Pointer tracing must not move keyboard focus to the plotting surface.
    e.preventDefault();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  trace(e.clientX - graph.getBoundingClientRect().left);
};
graph.onpointerleave = (e) => {
  if (e.pointerType !== 'touch') untrace();
};
graph.onfocus = () => {
  if (graph.matches(':focus-visible')) trace(width / 2);
};
graph.onblur = untrace;
graph.onkeydown = (e) => {
  const step = width / 200;
  switch (e.key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      trace(cursor - step);
      break;
    case 'ArrowRight':
    case 'ArrowUp':
      trace(cursor + step);
      break;
    case 'Home':
      trace(0);
      break;
    case 'End':
      trace(width);
      break;
    default:
      return;
  }
  e.preventDefault();
};
function results() {
  el('results').replaceChildren();
  for (const match of similar(fn)) {
    const item = document.createElement('button');
    const values = sample(match.fn, 6, 200),
      bounds = limits(values);
    const y = (52 * bounds.high) / (bounds.high - bounds.low);
    item.innerHTML =
      '<svg class="mini" viewBox="0 0 92 64" aria-hidden="true"><path stroke="currentColor" opacity=".18" d="M46 0V64M0 ' +
      (y + 6) +
      'H92"/><path transform="translate(0 6)" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" d="' +
      path(values, 92, 52, bounds) +
      '"/></svg><span><small></small><code></code></span><svg class="icon"><use href="#arrow"/></svg>';
    item.querySelector('small')!.textContent = match.family;
    item.querySelector('code')!.textContent = match.label;
    item.onpointerenter = item.onfocus = (event: Event) => {
      if (event.type === 'focus' && !item.matches(':focus-visible')) return;
      el('overlay').setAttribute('d', path(sample(match.fn, radius, steps), width, height, range));
    };
    item.onpointerleave = item.onblur = () => el('overlay').setAttribute('d', '');
    item.onclick = (event) => {
      plot(match.label, event.detail === 0);
      if (graph.getBoundingClientRect().top < 0)
        el('formula').closest('form')!.scrollIntoView({ block: 'start' });
    };
    el('results').append(item);
  }
}
function reflect() {
  const saved = favorites.includes(label);
  const query = formula.value.trim();
  el('clear').hidden = !label && !formula.value;
  (el('plot') as HTMLButtonElement).disabled = !query;
  el('action').textContent = label ? 'Plot' : 'Find curves';
  formula.setAttribute('aria-describedby', label ? 'error' : 'prompt error');
  el('count').textContent = String(favorites.length);
  el('save').setAttribute('aria-pressed', String(saved));
  el('save').title = saved ? 'Remove from favorites' : 'Save to favorites';
  el('save').setAttribute('aria-label', el('save').title);
  (el('save') as HTMLButtonElement).disabled = !label || query !== label;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-expression]'))
    button.setAttribute('aria-pressed', String(button.dataset.expression === label));
}
function zoom(to: number) {
  if (to < 0.375 || to > 768) return;
  try {
    limits(sample(fn, to, 2 * graph.clientWidth));
    radius = to;
    draw();
    if (!formula.hasAttribute('aria-invalid')) el('error').textContent = '';
    (el('minus') as HTMLButtonElement).disabled = radius === 768;
    (el('plus') as HTMLButtonElement).disabled = radius === 0.375;
  } catch (e) {
    el('error').textContent = (e as Error).message;
  }
}
function plot(expression: string, keyboard = false, restore = false) {
  formula.value = expression;
  try {
    const next = compile(expression);
    const samples = 2 * (graph.clientWidth || document.querySelector('.workspace')!.clientWidth);
    let to = 6;
    while (to < 768 && !sample(next, to, samples).some(Number.isFinite)) to *= 2;
    limits(sample(next, to, samples));
    workspace.classList.remove('empty');
    if (!restore && label !== expression) {
      history.pushState({ curve: expression }, '');
    }
    label = expression;
    fn = next;
    el('legend').textContent = label;
    el('legend').title = label;
    formula.removeAttribute('aria-invalid');
    zoom(to);
    results();
    el('announcement').textContent = 'Plotted ' + label + '. Four similar curves available.';
    if (keyboard) graph.focus();
  } catch (e) {
    el('error').textContent = (e as Error).message + (label ? ' Keeping the last plot.' : '');
    formula.setAttribute('aria-invalid', 'true');
    formula.focus();
  }
  reflect();
}
el('minus').onclick = () => zoom(radius * 2);
el('plus').onclick = () => zoom(radius / 2);
document.querySelector('form')!.onsubmit = (e) => {
  e.preventDefault();
  if (formula.value.trim())
    plot(formula.value.trim(), document.activeElement === el('plot') && el('plot').matches(':focus-visible'));
};
formula.oninput = () => {
  formula.removeAttribute('aria-invalid');
  el('error').textContent = '';
  reflect();
};
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-expression]'))
  b.onclick = (event) => plot(b.dataset.expression!, event.detail === 0);
el('save').onclick = () => {
  favorites = favorites.includes(label) ? favorites.filter((s) => s !== label) : [label, ...favorites];
  try {
    localStorage.setItem(store, JSON.stringify(favorites));
  } catch {
    el('error').textContent = 'Storage unavailable. Favorites will only last until you reload.';
  }
  reflect();
};
el('dismiss').onclick = () => modal.close();
function openDialog(saved: boolean) {
  el('instructions').hidden = saved;
  el('saved').hidden = !saved;
  el('title').textContent = saved ? 'Favorites' : 'How it works';
  modal.showModal();
}
el('help').onclick = () => openDialog(false);
el('favorites').onclick = () => {
  const list = el('saved');
  list.replaceChildren();
  for (const expression of favorites) {
    const button = document.createElement('button');
    button.textContent = expression;
    button.onclick = (event) => {
      modal.close();
      plot(expression, event.detail === 0);
    };
    list.append(button);
  }
  const hint = document.createElement('p');
  hint.textContent = favorites.length
    ? 'Saved in this browser. Select a curve to plot it.'
    : 'Select the star next to your expression to save it here.';
  list.prepend(hint);
  openDialog(true);
};
function clearPlot(restore = false, focusInput = true) {
  if (!restore && label) history.pushState(null, '');
  label = '';
  formula.value = '';
  formula.removeAttribute('aria-invalid');
  el('error').textContent = '';
  el('results').replaceChildren();
  workspace.classList.add('empty');
  reflect();
  if (focusInput) formula.focus();
}
el('clear').onclick = () => clearPlot();
el('home').onclick = (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  clearPlot(false, event.detail === 0);
  window.scrollTo(0, 0);
};
window.addEventListener('popstate', (event) => {
  if (event.state?.curve) plot(event.state.curve, false, true);
  else clearPlot(true, false);
});
if (history.state?.curve) plot(history.state.curve, false, true);

formula.onkeydown = (event) => {
  if (event.key === 'Escape' && !event.isComposing) clearPlot();
};
reflect();
new ResizeObserver(draw).observe(graph);
