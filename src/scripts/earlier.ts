const list = document.getElementById('earlier-list')!;
const controls = document.querySelector<HTMLElement>('#projects .steps')!;
const [prev, next] = controls.querySelectorAll('button');
const cards = Array.from(list.querySelectorAll('li'));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const end = () => list.scrollWidth - list.clientWidth;

function syncControls() {
  controls.hidden = end() <= 1;
  prev.disabled = list.scrollLeft < 1;
  next.disabled = list.scrollLeft >= end() - 1;
}

function move(direction: number, from = list.scrollLeft) {
  const points = cards.map(card => Math.min(card.offsetLeft, end()));
  const left = direction > 0
    ? points.find(x => x > from + 1) ?? end()
    : points.reverse().find(x => x < from - 1) ?? 0;
  list.scrollTo({ left, behavior: motion.matches ? 'instant' : 'smooth' });
}

prev.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
new ResizeObserver(syncControls).observe(list);
list.addEventListener('scroll', syncControls, { passive: true });
syncControls();

list.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const current = cards.findIndex(card => card.contains(event.target as Node));
  const target = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: cards.length - 1 }[event.key];
  if (target === undefined || !cards[target]) return;
  event.preventDefault();
  const anchor = cards[target].querySelector('a')!;
  anchor.focus({ preventScroll: true });
  anchor.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: motion.matches ? 'instant' : 'smooth' });
});

// Touch and trackpads use native scrolling. Capture a mouse only after a horizontal drag.
let drag: { id: number; start: number; left: number } | undefined;
let moved = false;
list.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = { id: event.pointerId, start: event.clientX, left: list.scrollLeft };
  moved = false;
});
window.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.start;
  if (!moved && Math.abs(dx) < 5) return;
  if (!moved) {
    moved = true;
    list.setPointerCapture(drag.id);
    list.classList.add('dragging');
  }
  list.scrollLeft = drag.left - dx;
});

function release() {
  if (!drag) return;
  const { left } = drag;
  drag = undefined;
  if (!moved) return;
  const dx = list.scrollLeft - left;
  const width = cards[1].offsetLeft;
  list.classList.remove('dragging');
  if (Math.abs(dx) > 16 && Math.abs(dx) < width * 0.5) move(Math.sign(dx), left);
  setTimeout(() => { moved = false; }, 0);
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', release);
list.addEventListener('click', event => {
  if (moved) event.preventDefault();
}, true);

export {};
