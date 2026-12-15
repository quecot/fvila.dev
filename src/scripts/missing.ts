const zero = document.querySelector<HTMLButtonElement>('.zero')!;
const number = zero.parentElement!;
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

const expressions = ['happy', 'surprised', 'wink', 'lost'] as const;
const mouth = zero.querySelector<SVGPathElement>('.mouth')!;
// A cubic curve from corner to corner. Separate the two lips to form the O.
const shapes = {
  lost: [82, 148, 91.33, 140, 102.33, 137.33, 115, 140, 0],
  happy: [69, 132, 77, 156, 117, 163, 133, 130, 0],
  surprised: [90.5, 145, 90.5, 145, 109.5, 145, 109.5, 145, 18],
  wink: [84, 143, 97.33, 148.33, 109, 145.33, 119, 134, 0],
};
let shape = shapes.lost;
let frame = 0;
let bounce: Animation | undefined;
function morph(face: keyof typeof shapes) {
  cancelAnimationFrame(frame);
  const start = performance.now();
  const from = shape;
  const to = shapes[face];
  function draw(now: number) {
    const t = reduced.matches ? 1 : Math.min(1, Math.max(0, now - start) / 230);
    const progress = 1 - (1 - t) ** 2 * (1 - 1.8 * t);
    shape = t === 1 ? to : from.map((value, i) => value + (to[i] - value) * progress);
    const [x, y, a, b, c, d, u, v, gap] = shape;
    const open = Math.max(0, gap);
    mouth.setAttribute('d', `M${x} ${y}C${a} ${b-open} ${c} ${d-open} ${u} ${v}C${c} ${d+open} ${a} ${b+open} ${x} ${y}Z`);
    if (t < 1) frame = requestAnimationFrame(draw);
  }
  draw(start);
}
let expression = 0;
let current: keyof typeof shapes = 'lost';
let drag: { id: number; x: number; y: number; down: number; touch: boolean } | undefined;
let moved = false;
zero.disabled = false;

zero.addEventListener('click', event => {
  if (event.detail && moved) return;
  current = expressions[expression++ % expressions.length];
  if (current !== 'lost') zero.dataset.face = current;
  else delete zero.dataset.face;
  morph(current);
  bounce?.cancel();
  if (!reduced.matches) {
    bounce = zero.animate(
      [{ scale: '.945' }, { scale: '1.035', offset: .46 }, { scale: '1' }],
      { duration: 260, easing: 'ease-out' },
    );
  }
});

zero.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || drag) return;
  moved = false;
  if (reduced.matches) return;
  const room = document.getElementById('missing-title')!.getBoundingClientRect().top - zero.getBoundingClientRect().bottom;
  drag = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    down: Math.max(1, (room - 6) * .8), touch: event.pointerType === 'touch',
  };
  zero.dataset.held = '';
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
      const pull = 1 / (1 + distance / (rect.width * .52));
      const x = dx * pull;
      const y = dy > 0 ? drag.down * Math.tanh(dy * pull / drag.down) : dy * pull;
      // Stretch along the pull, even diagonally. Opposite directions share an axis.
      const angle = Math.atan2(y, x);
      const stretch = 1 + .44 * Math.hypot(x, y) / rect.width;
      zero.style.setProperty('--stretch', `rotate(${angle}rad) scale(${stretch}, ${1 / stretch}) rotate(${-angle}rad)`);
      zero.style.setProperty('--x', x + 'px');
      zero.style.setProperty('--y', y + 'px');
      zero.style.setProperty('--tilt', x / rect.width * 64 - 6 + 'deg');
      for (const [side, push] of [['left', Math.min(x, 0)], ['right', Math.max(x, 0)]] as const) {
        number.style.setProperty('--' + side + '-push', push * .23 + 'px');
        number.style.setProperty('--' + side + '-lean', push / rect.width * 18 + 'deg');
      }
      if (!zero.hasAttribute('data-drag')) {
        zero.dataset.drag = '';
        morph('surprised');
      }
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

function resetLook() {
  for (const key of ['--look-x', '--look-y', '--eye-x', '--eye-y']) zero.style.removeProperty(key);
}
function release() {
  if (!drag) return;
  const { touch } = drag;
  drag = undefined;
  delete zero.dataset.held;
  if (zero.hasAttribute('data-drag')) {
    delete zero.dataset.drag;
    morph(current);
  }
  for (const key of ['--x', '--y', '--tilt', '--stretch']) zero.style.removeProperty(key);
  for (const side of ['left', 'right']) {
    number.style.removeProperty('--' + side + '-push');
    number.style.removeProperty('--' + side + '-lean');
  }
  if (touch) resetLook();
}
zero.addEventListener('lostpointercapture', release);
window.addEventListener('blur', release);
reduced.addEventListener('change', () => {
  release();
  if (reduced.matches) {
    resetLook();
    bounce?.cancel();
    morph(current);
  }
});
