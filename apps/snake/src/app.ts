import { draw } from './draw';
import { advance, createSnake, inside, type Point } from './motion';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
const joints = document.querySelector<HTMLButtonElement>('#joints')!;
const info = document.querySelector('dialog')!;
const dark = matchMedia('(prefers-color-scheme: dark)');
let palette = Number(document.querySelector<HTMLInputElement>('input[name=color]:checked')!.value);
let paused = false;
let target: Point | undefined;
let pointer: Point | undefined;
let width = 0, height = 0;
let snake: ReturnType<typeof createSnake>;
let last = 0, frame = 0;

function render() {
  ctx.clearRect(0, 0, width, height);
  draw(ctx, snake, palette, joints.getAttribute('aria-checked') === 'true', dark.matches, pointer);
}

function wake() {
  if (paused || document.hidden || info.open || !target || frame) return;
  frame = requestAnimationFrame(tick);
}

function tick(now: number) {
  frame = 0;
  if (paused || document.hidden || info.open || !target) { last = 0; return; }
  const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
  last = now;
  let moving = false;
  const steps = Math.ceil(dt * 120);
  for (let i = 0; i < steps; i++) moving = advance(snake, target, dt / steps);
  render();
  if (moving) wake();
  else last = 0;
}

function reset() {
  pointer = undefined;
  target = undefined;
  snake = createSnake(width, height);
  last = 0;
  render();
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h || (w === width && h === height && canvas.width === Math.round(w * dpr))) return;
  width = w;
  height = h;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  reset();
}
resize();
new ResizeObserver(resize).observe(canvas);

function guide(x: number, y: number) {
  if (paused) return;
  target = inside(snake, x, y);
  wake();
}

function point(event: PointerEvent) {
  if (paused || info.open || !event.isPrimary) return;
  if (event.type === 'pointerdown') {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
  } else if (event.pointerType === 'mouse') {
    // Some browsers dispatch a stationary pointer when the document appears.
    if (!pointer && !event.movementX && !event.movementY) return;
  } else if (!canvas.hasPointerCapture(event.pointerId)) return;
  const rect = canvas.getBoundingClientRect();
  pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  guide(pointer.x, pointer.y);
}
canvas.addEventListener('pointerdown', point);
window.addEventListener('pointermove', point);
function clearPointer() {
  pointer = undefined;
  render();
}
document.documentElement.addEventListener('pointerleave', clearPointer);
canvas.addEventListener('pointercancel', clearPointer);

function togglePause() {
  paused = !paused;
  pause.toggleAttribute('data-paused', paused);
  if (paused) clearPointer();
  const label = paused ? 'Resume' : 'Pause';
  pause.setAttribute('aria-label', label);
  pause.title = label + ' (Space)';
  last = 0;
  wake();
}
pause.addEventListener('click', togglePause);
document.getElementById('about')!.addEventListener('click', () => info.showModal());
document.getElementById('close')!.addEventListener('click', () => info.close());
info.addEventListener('click', event => {
  if (event.target !== info) return;
  const box = info.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) info.close();
});
info.addEventListener('close', wake);
document.addEventListener('visibilitychange', wake);
dark.addEventListener('change', render);

for (const swatch of document.querySelectorAll<HTMLElement>('[data-skin]')) {
  swatch.style.setProperty('--skin', swatch.dataset.skin!);
}
const swatches = document.querySelectorAll<HTMLInputElement>('input[name=color]');
for (const input of swatches) {
  input.addEventListener('change', () => {
    palette = Number(input.value);
    render();
  });
}
joints.addEventListener('click', () => {
  joints.setAttribute('aria-checked', String(joints.getAttribute('aria-checked') !== 'true'));
  render();
});

// Space should not reveal a focus ring on the control last clicked with a mouse.
document.addEventListener('pointerdown', () => document.documentElement.toggleAttribute('data-pointer', true), true);
window.addEventListener('keydown', event => {
  const root = document.documentElement;
  if (event.key === 'Tab' || event.key.startsWith('Arrow')) root.removeAttribute('data-pointer');
  if (info.open || event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
  if (/^[1-4]$/.test(event.key) && !event.shiftKey) {
    if (!event.repeat) swatches[Number(event.key) - 1].click();
    return;
  }
  if (event.key.toLowerCase() === 'j') { if (!event.repeat) joints.click(); return; }
  if (event.key.toLowerCase() === 'r') { if (!event.repeat) reset(); return; }
  const control = event.target instanceof HTMLButtonElement || event.target instanceof HTMLInputElement;
  if (event.code === 'Space' && (!control || root.hasAttribute('data-pointer'))) {
    event.preventDefault();
    if (!event.repeat) togglePause();
    return;
  }
  if (event.target instanceof HTMLInputElement) return;
  const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[event.key];
  if (!delta) return;
  event.preventDefault();
  pointer = undefined;
  const { x, y } = target ?? snake.joints[0];
  // A single arrow press must also clear the resting zone behind the head.
  const step = (event.repeat ? 26 : 112) * snake.scale;
  guide(x + step * delta[0], y + step * delta[1]);
});
