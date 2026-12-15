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
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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

function show(index: number, source: 'initial' | 'swipe' | 'select' = 'select') {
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
  stage.toggleAttribute('data-swipe', source === 'swipe');
  work.dataset.view = mode;
  views.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  slides.forEach((slide, i) => {
    const active = i === current;
    slide.classList.toggle('selected', active);
    slide.toggleAttribute('data-leaving', source === 'swipe' && i === previous);
    slide.inert = gallery && !active;
    thumbs[i].setAttribute('aria-pressed', String(active));
    if (active) slide.querySelector('img')!.loading = 'eager';
  });
  previews.setView(mode, item);
  if (source === 'initial') return;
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

let viewAnimation: Animation | undefined;
views.forEach((button) =>
  button.addEventListener('click', () => {
    if (mode === button.dataset.mode) return;
    viewAnimation?.cancel();
    mode = button.dataset.mode!;
    show(current);
    if (!reduced.matches) {
      viewAnimation = stage.animate(
        [{ opacity: .55, translate: '0 6px' }, { opacity: 1, translate: '0 0' }],
        { duration: 210, easing: 'cubic-bezier(.2,.74,.2,1)' },
      );
    }
  }),
);
thumbs.forEach((button, i) => button.addEventListener('click', () => {
  if (i !== current) show(i);
}));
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

let origin: { x: number; y: number; id: number; width: number } | undefined;
let dragged = false;
stage.addEventListener('transitionend', (event) => {
  if (event.propertyName === 'opacity' && event.target instanceof HTMLElement && event.target.hasAttribute('data-leaving')) {
    event.target.removeAttribute('data-leaving');
  }
});
stage.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  dragged = false;
  if (mode !== 'gallery') return;
  const link = (event.target as Element).closest('.project-link');
  if (!link) return;
  origin = { x: event.clientX, y: event.clientY, id: event.pointerId, width: stage.clientWidth };
  link.setPointerCapture(event.pointerId);
});
function finishGesture() {
  origin = undefined;
  stage.removeAttribute('data-drag');
  stage.style.removeProperty('--pull');
  stage.style.removeProperty('--zoom');
}
function trackGesture(event: PointerEvent) {
  if (!origin || event.pointerId !== origin.id) return;
  const dx = event.clientX - origin.x;
  const dy = event.clientY - origin.y;
  // Once a gesture has left the tap area, coming back must never open the link.
  if (Math.hypot(dx, dy) > 8) dragged = true;
  if (!dragged || mode !== 'gallery') return;
  const horizontal = Math.abs(dx) > Math.abs(dy) * 1.35;
  const travel = Math.min(16, origin.width * .027);
  if (horizontal && Math.abs(dx) > 38) {
    // The old slide becomes inert. Keep the pointer on the stage until release
    // and consume the gesture here so a long swipe only advances one project.
    if (event.type === 'pointermove') stage.setPointerCapture(event.pointerId);
    // Carry the outgoing frame a little further instead of snapping it back.
    stage.style.setProperty('--exit-x', Math.sign(dx) * travel + 'px');
    stage.style.setProperty('--exit-scale', String(1 + 2 * travel / origin.width));
    finishGesture();
    show(current + (dx < 0 ? 1 : -1), 'swipe');
    return;
  }
  if (reduced.matches || (!horizontal && !stage.hasAttribute('data-drag'))) return;
  const distance = Math.max(0, Math.abs(dx) - 8);
  const offset = Math.sign(dx) * travel * Math.tanh(distance * .32 / travel);
  stage.setAttribute('data-drag', '');
  stage.style.setProperty('--pull', offset + 'px');
  stage.style.setProperty('--zoom', String(1 + 2 * Math.abs(offset) / origin.width));
}
stage.addEventListener('pointermove', trackGesture);
function release(event: PointerEvent) {
  if (!origin || event.pointerId !== origin.id) return;
  if (event.type === 'pointerup') trackGesture(event);
  if (origin) finishGesture();
}
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);
stage.addEventListener('lostpointercapture', release);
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
show(current, 'initial');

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
viewer.addEventListener('close', async () => {
  video.pause();
  previews.sync();
  // Leave the final frame in place while the native dialog fades out.
  await Promise.allSettled(viewer.getAnimations().map(animation => animation.finished));
  if (viewer.open) return;
  video.removeAttribute('src');
  video.load();
});
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
