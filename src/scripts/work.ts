import { ordinal } from '../data/site';
import { framePreviews, projectPreviews } from './previews';

const work = document.querySelector<HTMLElement>('.work')!;
const stage = work.querySelector<HTMLElement>('.stage')!;
const viewer = work.querySelector<HTMLDialogElement>('.viewer')!;
const experiments = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-experiment]'));
framePreviews(stage);
const previews = projectPreviews(stage, viewer, experiments);
const slides = Array.from(work.querySelectorAll<HTMLElement>('.project'));
const thumbs = Array.from(work.querySelectorAll<HTMLButtonElement>('.thumb'));
const views = Array.from(work.querySelectorAll<HTMLButtonElement>('[data-mode]'));
const counter = work.querySelector('[data-current]')!;
const voice = work.querySelector('[data-announcer]')!;
const url = new URL(window.location.href);
// Older gallery links to games now open the corresponding experiment.
const selection = url.searchParams.get('show');
const oldSelection = selection === 'sunset-kart' ? 'sunshine-kart' : selection;
const experiment = experiments.find((link) => link.dataset.experiment === oldSelection);
if (experiment && (!url.hash || url.hash === '#work')) window.location.replace(experiment.href);
const requested = url.searchParams.get('view');
let mode = views.some((button) => button.dataset.mode === requested) ? requested! : 'gallery';
let current = Math.max(
  0,
  slides.findIndex((slide) => slide.dataset.key === selection),
);

function show(index: number, announce = true) {
  const previous = current;
  current = (index + slides.length) % slides.length;
  const item = slides[current];
  const gallery = mode === 'gallery';
  if (!gallery) delete stage.dataset.direction;
  else if (current !== previous) {
    // The unwrapped index preserves the direction across the last/first slide.
    stage.dataset.direction = index > previous ? 'next' : 'previous';
  }
  counter.textContent = ordinal(current + 1);
  work.dataset.view = mode;
  views.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  slides.forEach((slide, i) => {
    const active = i === current;
    slide.classList.toggle('selected', active);
    slide.inert = gallery && !active;
    thumbs[i].setAttribute('aria-pressed', String(active));
    if (active) slide.querySelector('img')!.loading = 'eager';
  });
  previews.setView(mode, item);
  if (!announce) return;
  if (gallery) {
    const name = item.dataset.title;
    const lang = document.documentElement.lang;
    voice.textContent = lang === 'ja'
      ? `${name}、全${slides.length}件中${current + 1}件目`
      : `${name}, ${current + 1} ${lang === 'es' ? 'de' : 'of'} ${slides.length}`;
  }
  const next = new URL(window.location.href);
  if (current) next.searchParams.set('show', item.dataset.key!);
  else next.searchParams.delete('show');
  if (gallery) next.searchParams.delete('view');
  else next.searchParams.set('view', mode);
  history.replaceState(history.state, '', next);
}

views.forEach((button) =>
  button.addEventListener('click', () => {
    mode = button.dataset.mode!;
    show(current);
  }),
);
thumbs.forEach((button, i) => button.addEventListener('click', () => show(i)));
work.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) => {
  button.addEventListener('click', () => show(current + Number(button.dataset.step)));
});

document.addEventListener('keydown', (event) => {
  if (mode !== 'gallery' || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (document.activeElement !== document.body && !work.contains(document.activeElement)) return;
  if (work.querySelector('dialog[open]')) return;
  const rect = stage.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const onCard = stage.querySelector('.project :focus');
    const onThumb = document.activeElement?.classList.contains('thumb');
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (onCard) slides[current].querySelector('a')?.focus({ preventScroll: true });
    if (onThumb) thumbs[current].focus({ preventScroll: true });
  }
});

let origin: { x: number; y: number; id: number } | undefined;
let dragged = false;
stage.addEventListener('pointerdown', (event) => {
  dragged = false;
  if (mode !== 'gallery' || !event.isPrimary || event.button !== 0) return;
  const link = (event.target as Element).closest('.project-link');
  if (!link) return;
  origin = { x: event.clientX, y: event.clientY, id: event.pointerId };
  link.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointerup', (event) => {
  if (!origin || event.pointerId !== origin.id) return;
  const dx = event.clientX - origin.x;
  const dy = event.clientY - origin.y;
  origin = undefined;
  if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.35) {
    dragged = true;
    show(current + (dx < 0 ? 1 : -1));
  }
});
stage.addEventListener('pointercancel', () => {
  origin = undefined;
});
stage.addEventListener(
  'click',
  (event) => {
    if (dragged && event.detail > 0) {
      event.preventDefault();
      dragged = false;
    }
  },
  true,
);
show(current, false);

// Leave the full clip unloaded until the visitor opens the viewer.
const video = viewer.querySelector('video')!;
const viewerLink = viewer.querySelector('a')!;
const clipTitle = viewer.querySelector<HTMLElement>('#clip-title')!;
const closeButton = viewer.querySelector<HTMLButtonElement>('form button')!;
work.querySelectorAll<HTMLButtonElement>('.clip').forEach((button) => {
  button.addEventListener('click', (event) => {
    const item = slides[current];
    clipTitle.textContent = item.dataset.title!;
    const caption = item.querySelector<HTMLTemplateElement>('template[data-caption]')!;
    viewer.querySelector('#clip-note')!.replaceChildren(caption.content.cloneNode(true));
    viewerLink.href = item.querySelector('a')!.href;
    viewer.style.setProperty('--clip-ratio', button.dataset.ratio!);
    video.poster = button.dataset.poster!;
    video.src = button.dataset.video!;
    viewer.showModal();
    // Keep focus inside the dialog. Keyboard activation starts on the close button.
    const initial = event.detail === 0 ? closeButton : clipTitle;
    if (document.activeElement !== initial) initial.focus({ preventScroll: true });
    previews.sync();
    video.play().catch(error => {
      if (error.name !== 'AbortError' && video.paused && viewer.open)
        video.dispatchEvent(new Event('playbackblocked'));
    });
  });
});
viewer.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  previews.sync();
});
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
