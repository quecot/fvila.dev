// The characters are independent of the questionnaire. No answer is selected here.
const stage = document.querySelector<HTMLElement>('.friend-stage')!;
const label = stage.querySelector<HTMLElement>('.friend-label')!;
const cast = [...stage.querySelectorAll<SVGGElement>('[data-friend]')];
let active: SVGGElement | undefined;
let hovered: SVGGElement | undefined;
let timer = 0;
let usingPointer = false;

function clear() {
  window.clearTimeout(timer);
  active?.classList.remove('awake', 'playing');
  active = undefined;
  delete stage.dataset.showing;
}

function show(friend: SVGGElement) {
  window.clearTimeout(timer);
  if (active === friend) return;
  clear();
  active = friend;
  label.textContent = friend.getAttribute('aria-label');
  stage.dataset.showing = friend.dataset.friend;
  friend.classList.add('awake');
}

export function replayGesture(friend: SVGGElement | HTMLButtonElement) {
  if (friend.classList.contains('playing')) {
    // A second tap should replay the gesture, even before the first one ends.
    friend.classList.remove('playing');
    void document.documentElement.offsetWidth;
  }
  friend.classList.add('playing');
}

function play(friend: SVGGElement) {
  show(friend);
  replayGesture(friend);
  if (!friend.classList.contains('key-focus') && hovered !== friend)
    timer = window.setTimeout(clear, 1700);
}

for (const [index, friend] of cast.entries()) {
  friend.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = friend;
    show(friend);
  });
  friend.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = undefined;
    if (active === friend && !friend.classList.contains('key-focus')) clear();
  });
  friend.addEventListener('pointercancel', clear);
  // Use the completed click so that a swipe, pinch or cancelled tap never plays a gesture.
  friend.addEventListener('click', () => play(friend));
  friend.addEventListener('focus', () => {
    if (usingPointer) return;
    friend.classList.add('key-focus');
    show(friend);
  });
  friend.addEventListener('blur', () => {
    friend.classList.remove('key-focus');
    if (active === friend) clear();
  });
  friend.addEventListener('keydown', event => {
    const key = event.key;
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      friend.classList.add('key-focus');
      if (key === 'Enter' && !event.repeat) play(friend);
    } else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(key)) {
      event.preventDefault();
      const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
      cast[(index + step + cast.length) % cast.length].focus({preventScroll: true});
    }
  });
  friend.addEventListener('keyup', event => {
    if (event.key === ' ' && !event.altKey && !event.metaKey && !event.ctrlKey) play(friend);
  });
}

document.addEventListener('pointerdown', event => {
  usingPointer = true;
  if (event.pointerType !== 'mouse') hovered = undefined;
  stage.querySelector('.key-focus')?.classList.remove('key-focus');
  if (!stage.contains(event.target as Node)) clear();
}, {capture: true, passive: true});
document.addEventListener('keydown', event => {
  usingPointer = false;
  if (event.key === 'Escape') clear();
}, true);
window.addEventListener('blur', clear);
