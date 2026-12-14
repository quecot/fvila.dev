import { replayGesture } from './friends';
import { emotions } from '../data/emotions';
import { sector } from '../components/chart';
import { address, availableBlock, count, example, explain, firstBlank, perBlock, resolveScreen, total, totals, type Answer, type Screen } from './model';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const find = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fields = find<HTMLFieldSetElement>('[data-question]');
const inputs = find<HTMLInputElement>('input[data-answer]');
const pages = find('[data-page]');
const steps = find<HTMLButtonElement>('[data-block]');
const petals = find<SVGGElement>('[data-segment]');
const names = find<HTMLButtonElement>('[data-emotion]');
const reflections = find('[data-reflection]');
const encores = find<HTMLButtonElement>('.encore');
const mapLabel = document.querySelector<HTMLElement>('.wheel .map-label')!;
const form = get<HTMLFormElement>('answers');
const reset = get<HTMLDialogElement>('reset');
const project = get<HTMLDialogElement>('project');

// Only the screen name goes into history. Answers live in this document alone.
const answers: Answer[] = Array(total).fill(null);
let current: Screen = 'home';
let lastBlock = 0;
let reviewing = false;
const homeTitle = document.title;

function clearError(index: number) {
  const field = fields[index];
  get('missing-' + index).hidden = true;
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-describedby');
}
function updateProgress() {
  const done = count(answers);
  get('progress').textContent = done + ' de ' + total + ' respuestas';
  const available = availableBlock(answers);
  for (const [block, button] of steps.entries()) {
    const from = block * perBlock;
    const answered = count(answers.slice(from, from + perBlock));
    button.disabled = block > available;
    button.dataset.done = String(answered);
    button.setAttribute('aria-label', 'Bloque ' + (block + 1) + ', ' + answered + ' de ' + perBlock + ' respuestas');
    if (block === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
}
function showPage(block: number) {
  lastBlock = block;
  get('block-title').textContent = 'Bloque ' + (block + 1) + ' de ' + pages.length;
  get('previous').querySelector('span')!.textContent = block ? 'Anterior' : 'Inicio';
  get('continue').querySelector('span')!.textContent = reviewing ? 'Volver al mapa' : block === pages.length - 1 ? 'Ver mi mapa' : 'Siguiente';
  for (const [i, page] of pages.entries()) page.hidden = i !== block;
  for (const input of inputs) input.checked = answers[Number(input.dataset.answer)] === +input.value;
  fields.forEach((_, i) => clearError(i));
  updateProgress();
}
// Hover and keyboard focus preview a score without committing a selection.
let preview: number | null = null;
let dismissPreview = 0;
let dismissEncore = 0;
function hideEncoreScore() {
  clearTimeout(dismissEncore);
  for (const button of encores) button.classList.remove('show-score');
}
function leaveMap() {
  clearTimeout(dismissPreview);
  dismissPreview = 0;
  if (preview !== null) {
    petals[preview].classList.remove('awake');
    names[preview].classList.remove('awake');
  }
  preview = null;
  mapLabel.hidden = true;
  mapLabel.textContent = '';
}
function peek(index: number) {
  hideEncoreScore();
  leaveMap();
  preview = index;
  petals[index].classList.add('awake');
  names[index].classList.add('awake');
  mapLabel.dataset.index = String(index);
  mapLabel.textContent = names[index].getAttribute('aria-label');
  mapLabel.hidden = false;
}
function choose(index: number | null, move = false) {
  hideEncoreScore();
  for (const [i, card] of reflections.entries()) {
    card.hidden = i !== index;
    names[i].setAttribute('aria-pressed', String(index === i));
    petals[i].classList.toggle('selected', index === i);
    if (i !== index) {
      petals[i].classList.remove('playing');
      encores[i].classList.remove('playing');
    }
  }
  if (index != null && move) {
    const element = reflections[index];
    const {bottom, top} = element.getBoundingClientRect();
    if (bottom > window.innerHeight || top < 0)
      element.scrollIntoView({block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth'});
  }
}
function showMap(sample: boolean) {
  const scores = sample ? example : totals(answers);
  if (!scores) return;
  const result = explain(scores);
  get('sample-badge').hidden = !sample;
  get('map-title').textContent = sample ? 'Un mapa de ejemplo' : 'Tu mapa de emociones';
  get('summary').textContent = result.summary;
  get('sample-home').hidden = get('sample-start').hidden = !sample;
  get('sample-start').querySelector('span')!.textContent = reviewing ? 'Ver mi mapa' : count(answers) ? 'Continuar' : 'Hacer el cuestionario';
  get('again').hidden = get('edit').hidden = sample;
  scores.forEach((score, i) => {
    petals[i].classList.remove('playing');
    encores[i].classList.remove('playing');
    names[i].querySelector('.score')!.textContent = String(score);
    names[i].setAttribute('aria-label', emotions[i].name + ', ' + score + ' de 16');
    encores[i].querySelector('.map-label')!.textContent = score + ' de 16';
    encores[i].setAttribute('aria-label', 'Animar a ' + emotions[i].name + ', ' + score + ' de 16');
    petals[i].querySelector('.fill')!.setAttribute('d', sector(score));
  });
  choose(result.initial);
  if (!sample) reviewing = true;
}

function show(screen: Screen, focus = true) {
  leaveMap();
  hideEncoreScore();
  current = screen;
  const home = screen === 'home';
  const test = typeof screen === 'number';
  const sample = screen === 'example';
  get('home').hidden = !home;
  get('questionnaire').hidden = !test;
  get('results').hidden = home || test;
  get('sample').hidden = !home;
  get('quit').hidden = home || sample;
  get('brand').toggleAttribute('disabled', home);
  let title: HTMLElement;
  if (home) {
    const answered = count(answers);
    get('begin').querySelector('span')!.textContent = reviewing ? 'Ver mi mapa' : answered ? 'Continuar' : 'Empezar';
    get('estimate').hidden = answered > 0;
    get('clear').hidden = !answered;
    title = get('intro-title');
  } else if (test) {
    showPage(screen);
    title = get('block-title');
  } else {
    showMap(sample);
    title = get('map-title');
  }
  document.title = home ? homeTitle : title.textContent + ' · Emociones TAC';
  if (focus) {
    window.scrollTo({top: 0, behavior: 'instant'});
    title.focus({preventScroll: true});
  }
}

function navigate(screen: Screen, replace = false) {
  if (current === screen && !replace) return;
  const target = location.pathname + address(screen);
  if (replace) history.replaceState(null, '', target);
  else history.pushState(null, '', target);
  show(screen);
}
function restore(focus: boolean) {
  const target = resolveScreen(location.hash, answers);
  if (address(target) !== location.hash)
    history.replaceState(null, '', location.pathname + address(target));
  show(target, focus);
}
const start = () => navigate(reviewing ? 'result' : lastBlock);
const home = () => navigate('home');

get('about').addEventListener('click', () => project.showModal());
get('sample').addEventListener('click', () => navigate('example'));
get('brand').addEventListener('click', home);
get('quit').addEventListener('click', home);
get('begin').addEventListener('click', start);
get('sample-home').addEventListener('click', home);
get('sample-start').addEventListener('click', start);
get('edit').addEventListener('click', () => navigate(0));
get('previous').addEventListener('click', () => {
  if (typeof current === 'number') navigate(current === 0 ? 'home' : current - 1);
});
steps.forEach((button, i) => button.addEventListener('click', () => {
  if (i <= availableBlock(answers)) navigate(i);
}));
form.addEventListener('change', event => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.checked) return;
  const index = Number(input.dataset.answer);
  answers[index] = Number(input.value);
  clearError(index);
  updateProgress();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (typeof current !== 'number') return;
  const missing = firstBlank(answers, current);
  if (missing !== -1) {
    const field = fields[missing];
    const id = 'missing-' + missing;
    get(id).hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', id);
    field.querySelector('input')!.focus({preventScroll: true});
    field.scrollIntoView({block: 'center', behavior: reduced.matches ? 'instant' : 'smooth'});
    return;
  }
  if (reviewing || current === pages.length - 1) {
    if (count(answers) === total) navigate('result');
    else navigate(availableBlock(answers));
  } else navigate(current + 1);
});
for (const [i, button] of names.entries()) {
  const petal = petals[i];
  const encore = encores[i];
  const leave = () => { if (preview === i) leaveMap(); };
  for (const target of [petal, button]) {
    target.addEventListener('pointerenter', event => {
      if ((event as PointerEvent).pointerType === 'mouse') peek(i);
    });
    target.addEventListener('pointerleave', event => {
      if ((event as PointerEvent).pointerType === 'mouse') leave();
    });
    target.addEventListener('pointercancel', leave);
  }
  button.addEventListener('focus', () => peek(i));
  button.addEventListener('blur', leave);
  button.addEventListener('click', () => {
    leaveMap();
    choose(i, true);
    replayGesture(petal);
    replayGesture(encore);
  });
  petal.addEventListener('click', () => {
    const wasHovering = preview === i && !dismissPreview;
    choose(i);
    peek(i);
    replayGesture(petal);
    replayGesture(encore);
    if (!wasHovering) dismissPreview = window.setTimeout(leaveMap, 2300);
  });
  encore.addEventListener('click', () => {
    hideEncoreScore();
    encore.classList.add('show-score');
    dismissEncore = window.setTimeout(hideEncoreScore, 2300);
    replayGesture(encore);
    replayGesture(petal);
  });
  encore.addEventListener('blur', hideEncoreScore);
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { leaveMap(); hideEncoreScore(); }
});
document.addEventListener('pointerdown', event => {
  if (preview !== null && !petals[preview].contains(event.target as Node)) leaveMap();
}, {passive: true});
window.addEventListener('blur', leaveMap);
for (const element of [get('clear'),get('again')]) element.addEventListener('click', () => reset.showModal());
get('confirm-reset').addEventListener('click', () => {
  reset.close();
  form.reset();
  answers.fill(null);
  lastBlock = 0;
  reviewing = false;
  choose(null);
  get('summary').textContent = '';
  names.forEach((b, i) => {
    b.removeAttribute('aria-label');
    b.querySelector('.score')!.textContent = '';
    encores[i].setAttribute('aria-label', 'Animar a ' + emotions[i].name);
    encores[i].querySelector('.map-label')!.textContent = '';
    petals[i].querySelector('.fill')!.removeAttribute('d');
  });
  navigate(0, true);
});
for (const dialog of [reset, project]) {
  dialog.querySelector('[data-dismiss]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}

history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  if (reset.open) reset.close();
  if (project.open) project.close();
  restore(true);
});
window.addEventListener('pageshow', event => { if (event.persisted) restore(false); });
restore(false);

// Follow the pointer within the active illustration, keeping touch and reduced motion still.
const friends = document.querySelector<SVGSVGElement>('#friends')!;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
let frame = 0;
let looking: SVGElement | HTMLElement | undefined;
function relax() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (!looking) return;
  looking.style.removeProperty('--look-x');
  looking.style.removeProperty('--look-y');
  looking = undefined;
}
window.addEventListener('pointermove', event => {
  if (reduced.matches || !fine.matches || event.pointerType !== 'mouse') return;
  const target = current === 'home' ? friends :
    (event.target as Element | null)?.closest?.<HTMLElement | SVGElement>('.encore, [data-segment]') ?? undefined;
  if (target !== looking) relax();
  if (frame || !target) return;
  looking = target;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const r = (target === friends ? target : target.querySelector('.avatar') || target).getBoundingClientRect();
    if (!r.width || !r.height) return;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    target.style.setProperty('--look-x', clamp((event.clientX-r.left)/r.width*2-1)*3+'px');
    target.style.setProperty('--look-y', clamp((event.clientY-r.top)/r.height*2-1)*2.4+'px');
  });
}, {passive: true});
document.addEventListener('pointerleave', relax);
reduced.addEventListener('change', relax);
fine.addEventListener('change', relax);
window.addEventListener('blur', relax);
