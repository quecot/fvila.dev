const zero = document.querySelector<HTMLButtonElement>('.zero')!;
const surprise = document.querySelector<HTMLAnchorElement>('[data-surprise]')!;
const paths = surprise.dataset.surprise!.split(' ');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let previousProject: string | undefined;
function shuffle() {
  const choices = paths.filter(path => path !== previousProject);
  previousProject = choices[Math.floor(Math.random() * choices.length)];
  surprise.href = previousProject;
}
shuffle();
window.addEventListener('pageshow', event => { if (event.persisted) shuffle(); });

const expressions = ['happy', 'surprised', 'wink', ''];
let expression = 0;
let drag: { id: number; x: number; y: number } | undefined;
let moved = false;
zero.disabled = false;

zero.addEventListener('click', event => {
  if (event.detail && moved) return;
  const face = expressions[expression++ % expressions.length];
  if (face) zero.dataset.face = face;
  else delete zero.dataset.face;
});

zero.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  moved = false;
  if (reduced.matches) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  zero.setPointerCapture(event.pointerId);
});

document.addEventListener('pointermove', event => {
  if (!event.isPrimary || reduced.matches || (event.pointerType === 'touch' && !drag)) return;
  const rect = zero.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;

  if (drag?.id === event.pointerId) {
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 5) moved = true;
    if (moved) {
      // The further the dot moves, the more it resists the pull.
      const pull = 1 / (1 + distance / (rect.width * .55));
      zero.style.setProperty('--x', dx * pull + 'px');
      zero.style.setProperty('--y', dy * pull + 'px');
      zero.style.setProperty('--tilt', dx * pull / rect.width * 70 + 'deg');
      zero.dataset.drag = '';
    }
  }

  // Move the face slightly, then let the pupils travel further inside the eyes.
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  const radius = Math.max(rect.width * .55, Math.hypot(x, y));
  zero.style.setProperty('--look-x', 12 * x / radius + 'px');
  zero.style.setProperty('--look-y', 10 * y / radius + 'px');
  zero.style.setProperty('--eye-x', 11 * x / radius + 'px');
  zero.style.setProperty('--eye-y', 13 * y / radius + 'px');
}, { passive: true });

zero.addEventListener('lostpointercapture', () => {
  drag = undefined;
  delete zero.dataset.drag;
  for (const key of ['--x', '--y', '--tilt']) zero.style.removeProperty(key);
});
