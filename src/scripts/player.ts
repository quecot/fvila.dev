// All clips start muted. Playback alone never reveals the controls.
type InlineVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

export function mountPlayer(root: HTMLElement) {
  const video = root.querySelector<InlineVideo>('video')!;
  const bar = root.querySelector<HTMLElement>('.transport')!;
  const play = bar.querySelector<HTMLButtonElement>('.transport-play')!;
  const sound = bar.querySelector<HTMLButtonElement>('.transport-sound');
  const size = bar.querySelector<HTMLButtonElement>('.transport-size')!;
  const seek = bar.querySelector<HTMLInputElement>('input')!;
  const line = bar.querySelector<HTMLElement>('.timeline')!;
  const tip = bar.querySelector<HTMLElement>('.scrub-time')!;
  const current = bar.querySelector('.elapsed')!;
  const end = bar.querySelector('.duration')!;
  const status = root.querySelector<HTMLElement>('.player-feedback [role=status]')!;
  const retry = root.querySelector<HTMLButtonElement>('.player-feedback button')!;
  let loadingTimer: number | undefined;
  let timeout: number | undefined;
  let frame = 0;
  let drag: { id: number; direct: boolean; resume: boolean } | undefined;
  let revealOnly = false;
  let mouse = false;

  function clearFeedback() {
    clearTimeout(loadingTimer);
    status.textContent = '';
    retry.hidden = true;
    root.removeAttribute('data-waiting');
    root.removeAttribute('data-failed');
  }
  function retryPlayback() {
    const keyboard = retry.matches(':focus-visible');
    clearFeedback();
    video.load();
    video.play().catch(state);
    if (keyboard) play.focus({ preventScroll: true });
  }
  retry.addEventListener('click', retryPlayback);
  video.addEventListener('waiting', () => {
    clearTimeout(loadingTimer);
    loadingTimer = window.setTimeout(() => {
      if (video.paused || video.error || drag || video.readyState >= video.HAVE_FUTURE_DATA) return;
      root.setAttribute('data-waiting', '');
      status.textContent = status.dataset.loading!;
    }, 450);
  });
  for (const event of ['playing', 'canplay', 'emptied']) video.addEventListener(event, clearFeedback);
  video.addEventListener('pause', () => {
    if (!video.error) clearFeedback();
  });
  video.addEventListener('error', () => {
    if (!video.hasAttribute('src') || !video.error) return;
    clearFeedback();
    root.setAttribute('data-failed', '');
    status.textContent = status.dataset.error!;
    retry.hidden = false;
  });

  function hide() {
    clearTimeout(timeout);
    if (drag || bar.querySelector(':focus-visible')) return;
    root.setAttribute('data-idle', '');
  }
  function reveal() {
    clearTimeout(timeout);
    root.removeAttribute('data-idle');
    if (!frame && !video.paused && !document.hidden) frame = requestAnimationFrame(animate);
    if (video.paused || drag) return;
    timeout = window.setTimeout(() => {
      if (mouse && bar.querySelector('button:hover, input:hover')) return;
      hide();
    }, 1250);
  }
  function updateLabel(button: HTMLButtonElement, value: string) {
    button.setAttribute('aria-label', value);
    button.title = value;
  }
  function position() {
    const time = video.currentTime || 0;
    const shown = clock(time);
    if (current.textContent !== shown) current.textContent = shown;
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    const ratio = Math.min(1, time / duration);
    line.style.setProperty('--played', ratio * 100 + '%');
    if (!drag || drag.direct) seek.value = String(time);
    const text = shown + ' / ' + end.textContent;
    if (seek.getAttribute('aria-valuetext') !== text) seek.setAttribute('aria-valuetext', text);
  }
  function metadata() {
    const duration = video.duration;
    seek.disabled = !(Number.isFinite(duration) && duration > 0);
    seek.max = seek.disabled ? '1' : String(duration);
    end.textContent = seek.disabled ? '–:––' : clock(Math.round(duration));
    if (seek.disabled) {
      seek.value = '0';
      line.style.setProperty('--played', '0%');
      seek.removeAttribute('aria-valuetext');
    }
    position();
  }
  function animate() {
    frame = 0;
    if (video.paused || document.hidden || root.hasAttribute('data-idle')) return;
    position();
    frame = requestAnimationFrame(animate);
  }
  function state() {
    cancelAnimationFrame(frame);
    frame = 0;
    root.toggleAttribute('data-playing', !video.paused);
    updateLabel(play, video.paused ? play.dataset.play! : play.dataset.pause!);
    if (!root.hasAttribute('data-idle')) reveal();
    position();
  }
  function toggle() {
    reveal();
    if (video.error) return retryPlayback();
    if (!video.paused) video.pause();
    else video.play().catch(state);
  }
  function fullscreen() {
    const on = document.fullscreenElement === root;
    const changed = root.hasAttribute('data-full') !== on;
    root.toggleAttribute('data-full', on);
    updateLabel(size, on ? size.dataset.exit! : size.dataset.enter!);
    if (changed) reveal();
  }
  async function expand() {
    if (document.fullscreenElement === root) {
      await document.exitFullscreen().catch(() => {});
    } else if (document.fullscreenEnabled && root.requestFullscreen) {
      try {
        await root.requestFullscreen();
      } catch {
        video.webkitEnterFullscreen?.();
      }
    } else video.webkitEnterFullscreen?.();
  }

  video.addEventListener('click', () => {
    if (revealOnly) {
      revealOnly = false;
      reveal();
      return;
    }
    toggle();
  });
  play.addEventListener('click', toggle);
  if (sound) {
    const syncSound = () => {
      sound.toggleAttribute('data-muted', video.muted);
      updateLabel(sound, video.muted ? sound.dataset.unmute! : sound.dataset.mute!);
    };
    sound.addEventListener('click', () => { video.muted = !video.muted; });
    video.addEventListener('volumechange', syncSound);
    syncSound();
  }
  size.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  size.addEventListener('click', expand);
  document.addEventListener('fullscreenchange', fullscreen);
  document.addEventListener('visibilitychange', state);
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, state);
  for (const event of ['durationchange', 'loadedmetadata', 'emptied'])
    video.addEventListener(event, metadata);
  video.addEventListener('emptied', () => {
    drag = undefined;
    line.removeAttribute('data-scrubbing');
    tip.textContent = '';
    hide();
  });
  video.addEventListener('playbackblocked', reveal);
  video.addEventListener('seeked', position);
  video.addEventListener('timeupdate', () => {
    if (!frame) position();
  });
  root.addEventListener('focusin', reveal);
  root.addEventListener('focusout', () => {
    if (!root.hasAttribute('data-idle')) reveal();
  });
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    mouse = true;
    reveal();
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') {
      mouse = false;
      hide();
    }
  });
  root.addEventListener('pointerdown', (event) => {
    mouse = event.pointerType === 'mouse';
    // Wait for a real tap. Scrolling over the video must not expose the bar.
    revealOnly = event.pointerType === 'touch' && event.target === video && root.hasAttribute('data-idle');
    if (!revealOnly) reveal();
  });
  root.addEventListener('pointercancel', () => { revealOnly = false; });
  root.addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    reveal();
    if (event.key.toLowerCase() === 'f') void expand();
    else if (event.key.toLowerCase() === 'm' && sound) sound.click();
    else if (event.key.toLowerCase() === 'k' || (event.key === ' ' && event.target === seek)) toggle();
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (!seek.disabled)
        video.currentTime = Math.max(
          0,
          Math.min(video.duration, video.currentTime + (event.key === 'ArrowLeft' ? -1 : 1)),
        );
      position();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  });
  function scrub(event: PointerEvent) {
    if (seek.disabled || (drag && drag.id !== event.pointerId)) return;
    if (!drag && event.pointerType !== 'mouse') return;
    const bounds = seek.getBoundingClientRect();
    if (!bounds.width) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const time = ratio * video.duration;
    tip.textContent = clock(time);
    tip.style.left = ratio * 100 + '%';
    if (drag?.direct && video.currentTime !== time) {
      video.currentTime = time;
      position();
    }
  }
  // On iOS the native range thumb can drag, but the rest of the track may only tap.
  // A touch anywhere on the track owns the gesture until release, even outside it.
  line.addEventListener('pointerdown', (event) => {
    if (seek.disabled || drag || event.isPrimary === false || event.button > 0) return;
    const direct = event.pointerType !== 'mouse' || event.target !== seek;
    drag = { id: event.pointerId, direct, resume: direct && !video.paused };
    if (direct) {
      event.preventDefault();
      line.setPointerCapture(event.pointerId);
      line.setAttribute('data-scrubbing', '');
      if (drag.resume) video.pause();
    } else seek.setPointerCapture(event.pointerId);
    scrub(event);
    reveal();
  });
  line.addEventListener('pointermove', scrub);
  function finishScrub(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    if (event.type === 'pointerup' && drag.direct) scrub(event);
    const { resume, direct } = drag;
    drag = undefined;
    line.removeAttribute('data-scrubbing');
    if (direct) tip.textContent = '';
    position();
    reveal();
    if (resume && !seek.disabled) video.play().catch(state);
  }
  line.addEventListener('pointerup', finishScrub);
  line.addEventListener('pointercancel', finishScrub);
  line.addEventListener('lostpointercapture', finishScrub);
  seek.addEventListener('input', () => {
    if (drag?.direct || seek.disabled) return;
    video.currentTime = seek.valueAsNumber;
    position();
    reveal();
  });
  metadata();
  fullscreen();
  state();
  if (video.hasAttribute('src') && video.paused && matchMedia('(prefers-reduced-motion: reduce)').matches)
    reveal();
  video.controls = false;
  bar.hidden = false;
  root.setAttribute('data-ready', '');
}
