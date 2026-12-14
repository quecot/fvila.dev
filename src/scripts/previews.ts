type Preview = {
  video: HTMLVideoElement;
  toggle: HTMLButtonElement | null;
  inGrid: boolean;
  visible: boolean;
  request: number;
};

export function projectPreviews(stage: HTMLElement, viewer: HTMLDialogElement, experiments: HTMLAnchorElement[] = []) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedData = matchMedia('(prefers-reduced-data: reduce)');
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const projects = Array.from(stage.querySelectorAll<HTMLElement>('.project'));
  const watched = new Map<Element, Preview>();
  const parked = new Map<HTMLVideoElement, Preview>();
  const saveData = () => reducedData.matches || connection?.saveData;
  let grid = false;
  let gallery: HTMLElement | null = null;
  let selected: HTMLElement | null = null;
  let pausedByVisitor = false;

  function unload(preview: Preview) {
    const { video, toggle } = preview;
    preview.request++;
    video.pause();
    video.classList.remove('ready', 'framed');
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    if (toggle) toggle.hidden = true;
  }

  function reveal({ video, toggle }: Preview) {
    if (!video.hasAttribute('src') || video.readyState < video.HAVE_CURRENT_DATA || !video.videoWidth || video.error) {
      video.classList.remove('ready');
      return;
    }
    video.classList.add('ready');
    if (!toggle || video.parentElement!.querySelector('.preview-backdrop')) return;
    // Use a tiny copy of the opening frame behind the pullback, never a second player.
    const backdrop = document.createElement('canvas');
    backdrop.width = 64;
    backdrop.height = Math.round(64 * video.videoHeight / video.videoWidth);
    backdrop.className = 'preview-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    const context = backdrop.getContext('2d');
    if (!context) return;
    context.drawImage(video, 0, 0, backdrop.width, backdrop.height);
    video.before(backdrop);
  }

  function syncVideo(preview: Preview) {
    const { video, toggle, visible } = preview;
    if (reduce.matches || (preview.inGrid && saveData())) {
      unload(preview);
      return;
    }

    if (toggle) {
      const label = pausedByVisitor ? toggle.dataset.resume! : toggle.dataset.pause!;
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.toggleAttribute('data-paused', pausedByVisitor);
      if (pausedByVisitor) toggle.hidden = false;
    }
    if (!visible || document.hidden || viewer.open || (toggle && pausedByVisitor)) {
      preview.request++;
      video.pause();
      return;
    }
    if (!video.paused) return;

    // A late play() from another view must not replace a poster or reveal stale controls.
    const id = ++preview.request;
    video.muted = true;
    video.playsInline = true;
    if (!video.hasAttribute('src')) video.src = video.dataset.preview!;
    video
      .play()
      .then(() => {
        if (id !== preview.request) return;
        reveal(preview);
        if (toggle) toggle.hidden = false;
      })
      .catch(() => {
        if (id === preview.request) unload(preview);
      });
  }

  function clearParked() {
    parked.forEach(unload);
    parked.clear();
  }

  function sync() {
    if (reduce.matches || saveData()) clearParked();
    watched.forEach(syncVideo);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const preview = watched.get(entry.target);
      if (!preview) continue;
      preview.visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      syncVideo(preview);
    }
  }, { threshold: 0.2 });

  function watch(card: HTMLElement, inGrid = false) {
    const video = card.querySelector<HTMLVideoElement>('.preview');
    if (!video) return;
    const art = video.parentElement!;
    const toggle = card === gallery ? card.querySelector<HTMLButtonElement>('.preview-toggle') : null;
    const preview = { video, toggle, inGrid, visible: false, request: 0 };
    watched.set(art, preview);
    // Reuse the decoded frame immediately, even before the observer fires.
    const previous = parked.get(video);
    if (previous) {
      parked.delete(video);
      if (previous.toggle && !toggle) previous.toggle.hidden = true;
      reveal(preview);
      if (toggle) toggle.hidden = !video.classList.contains('ready');
    }
    observer.observe(art);
  }

  function unwatch(card: HTMLElement, keepFrame = false) {
    const art = card.querySelector<HTMLVideoElement>('.preview')?.parentElement;
    if (!art) return;
    const preview = watched.get(art);
    if (!preview) return;
    observer.unobserve(art);
    watched.delete(art);
    const { video } = preview;
    if (keepFrame && video.classList.contains('ready') && !reduce.matches && !saveData()) {
      preview.request++;
      video.pause();
      parked.set(video, preview);
      // Rewind off screen. A quick reversal reclaims the frame before the fade ends.
      const rewind = () => {
        if (parked.get(video) !== preview) return;
        video.classList.remove('framed');
        if (video.currentTime) video.currentTime = 0;
      };
      const fade = preview.toggle && card.inert &&
        card.getAnimations().find((a) => 'transitionProperty' in a && a.transitionProperty === 'opacity');
      if (fade) fade.finished.then(rewind, rewind);
      else rewind();
      return;
    }
    unload(preview);
  }

  // List rows and experiments follow the pointer or keyboard independently of the grid.
  function select(card: HTMLElement | null, keepFrame = false) {
    if (selected === card) return;
    if (selected) unwatch(selected, keepFrame);
    selected = card;
    if (card) watch(card);
  }

  let hovered: HTMLElement | null = null;
  let focused: HTMLElement | null = null;
  let timer: number | undefined;

  function previewCard() {
    window.clearTimeout(timer);
    const card = hovered ?? focused;
    if (!card) return select(gallery);
    if (card === selected) return;
    if (selected !== gallery) select(null);
    // Ignore quick passes across other rows on the way to a project.
    if (hovered) timer = window.setTimeout(() => select(card), 110);
    else select(card);
  }

  function clearHover() {
    window.clearTimeout(timer);
    hovered = focused = null;
  }

  function setView(mode: string, slide: HTMLElement) {
    clearHover();
    const nextGrid = mode === 'grid';
    const nextGallery = mode === 'gallery' ? slide : null;
    const keepClips = nextGrid || !!nextGallery;
    if (!keepClips) clearParked();
    if (grid && !nextGrid) projects.forEach((card) => unwatch(card, keepClips));
    if (gallery !== nextGallery) select(null, keepClips && !!selected && projects.includes(selected));
    gallery = nextGallery;
    select(gallery);
    if (nextGrid) {
      if (!grid) projects.forEach((card) => watch(card, true));
      else sync();
    }
    grid = nextGrid;
  }

  function bindCard(card: HTMLElement, link: HTMLAnchorElement, experiment = false) {
    const responds = () => experiment || (!grid && !gallery);
    link.addEventListener('pointerenter', (event) => {
      if (!responds() || event.pointerType === 'touch' || event.buttons) return;
      hovered = card;
      previewCard();
    });
    const leave = () => {
      if (hovered !== card) return;
      hovered = null;
      previewCard();
    };
    link.addEventListener('pointerleave', leave);
    link.addEventListener('pointercancel', leave);
    link.addEventListener('focus', () => {
      if (!responds() || !link.matches(':focus-visible')) return;
      hovered = null;
      focused = card;
      previewCard();
    });
    link.addEventListener('blur', () => {
      if (focused !== card) return;
      focused = null;
      previewCard();
    });
  }

  for (const card of projects) {
    bindCard(card, card.querySelector<HTMLAnchorElement>('.project-link')!);
    const video = card.querySelector<HTMLVideoElement>('.preview');
    if (!video) continue;
    const art = video.parentElement!;
    video.addEventListener('loadeddata', () => {
      const preview = watched.get(art);
      if (preview?.toggle && !reduce.matches) reveal(preview);
    });
    video.addEventListener('error', () => {
      const preview = watched.get(art) ?? parked.get(video);
      if (!preview || !video.error) return;
      parked.delete(video);
      unload(preview);
    });
  }
  for (const link of experiments) bindCard(link, link, true);

  stage.querySelectorAll('.preview-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      pausedByVisitor = !pausedByVisitor;
      sync();
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (hovered || focused)) {
      clearHover();
      select(gallery);
    }
  });
  reduce.addEventListener('change', sync);
  reducedData.addEventListener('change', sync);
  connection?.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('online', sync);
  return { setView, sync };
}

// Time the pullback to the cut from the opening shot to the site recording.
const revealAt: Record<string, number> = {
  'salmon-visuals': 3.0,
  'colors-co': 1.95,
  'vila-subias': 2.1,
  'adria-ruval': 2.2,
  'viernes-studio': 2.15,
  'amari-kogyo': 1.72,
  blaze: 3.5,
  'nicolau-alvarez': 2.25,
};

export function previewLayout(width: number, height: number, ratio: number, contain = false) {
  const wide = width / height > 1.85;
  // Leave the top right clear for the player and the bottom left for the title.
  const top = wide ? Math.max(70, width * 0.024 + 54) : Math.max(64, width * 0.04 + 44);
  const bottom = wide ? width * 0.031 + Math.max(46, width * 0.042) + 10 : Math.max(94, height * 0.24);
  const cover = contain ? Math.min(width, height * ratio) : Math.max(width, height * ratio);
  const fit = Math.max(0, Math.min(width * (wide ? 0.55 : 0.89), (height - top - bottom) * ratio));
  return { cover, fit: fit / cover, x: wide ? width * 0.12 : 0, y: (top - bottom) / 2 };
}

export function framePreviews(stage: HTMLElement) {
  const videos = Array.from(stage.querySelectorAll<HTMLVideoElement>('video.preview'));
  function measure(video: HTMLVideoElement) {
    if (!video.videoWidth || !stage.closest('[data-view="gallery"]') || !stage.clientWidth || !stage.clientHeight) return;
    const ratio = video.videoWidth / video.videoHeight;
    // Keep all four floating films visible at both portrait and panoramic sizes.
    const contain = video.closest<HTMLElement>('[data-key]')?.dataset.key === 'vila-subias';
    const { cover, fit, x, y } = previewLayout(stage.clientWidth, stage.clientHeight, ratio, contain);
    video.style.setProperty('--cover-width', cover + 'px');
    video.style.setProperty('--cover-height', cover / ratio + 'px');
    video.style.setProperty('--fit', String(fit));
    video.style.setProperty('--shift-x', x + 'px');
    video.style.setProperty('--shift-y', y + 'px');
  }
  for (const video of videos) {
    const start = revealAt[video.closest<HTMLElement>('[data-key]')!.dataset.key!];
    video.addEventListener('loadedmetadata', () => measure(video));
    video.addEventListener('timeupdate', () => {
      video.classList.toggle('framed', video.hasAttribute('src') && video.currentTime >= start && !!stage.closest('[data-view="gallery"]'));
    });
    video.addEventListener('emptied', () => {
      video.classList.remove('framed');
      if (video.readyState < video.HAVE_CURRENT_DATA) video.classList.remove('ready');
    });
  }
  new ResizeObserver(() => videos.forEach(measure)).observe(stage);
}
