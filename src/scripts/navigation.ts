const masthead = document.querySelector<HTMLElement>('.masthead')!;
const links = masthead.querySelectorAll<HTMLAnchorElement>('[data-section]');
const languages = masthead.querySelectorAll<HTMLAnchorElement>('a[hreflang]');
const work = document.getElementById('work');
const isProject = !!document.querySelector('article.case');
const contact = document.getElementById('contact')!;
const sections = ['projects', 'experiments', 'about', 'cms']
  .map((id) => document.getElementById(id))
  .filter((el): el is HTMLElement => !!el);

function currentSection() {
  const edge = masthead.getBoundingClientRect().bottom;
  const threshold = Math.max(edge + 20, window.innerHeight * 0.36);
  const footer = contact.getBoundingClientRect();
  const atEnd = footer.bottom < window.innerHeight + 2;
  const inContact = atEnd || footer.top < threshold || footer.top + footer.height / 2 <= window.innerHeight;

  // A short page can show the whole footer even when the visitor is still at the top.
  if (atEnd && window.scrollY === 0 && location.hash !== '#contact') return '';

  // Lower anchors can stop at the end of the document before reaching the header.
  if (inContact) {
    const target = sections.find((section) => '#' + section.id === location.hash);
    if (target) {
      const top = target.getBoundingClientRect().top;
      if (top >= edge - 1 && top < window.innerHeight * 0.62) return target.id;
    }
    return 'contact';
  }
  for (const section of sections) {
    if (section.getBoundingClientRect().top < threshold) return section.id;
  }
  if (work && work.getBoundingClientRect().top <= workOffset + 4) return 'work';
  return '';
}

function updateLanguages(section: string) {
  // Each server-rendered path already points to the corresponding page in that language.
  const params = new URLSearchParams();
  if (work) {
    const query = new URLSearchParams(location.search);
    for (const key of ['show', 'view']) {
      const value = query.get(key);
      if (value) params.set(key, value);
    }
  }
  for (const link of languages) {
    const url = new URL(link.href);
    url.search = params.toString();
    url.hash = section;
    link.setAttribute('href', url.pathname + url.search + url.hash);
  }
}

// Keep the exact section for language links, even when it shares a navigation item.
function activeLink(section: string) {
  if (section === 'contact') return 'contact';
  if (isProject) return 'work';
  if (section === 'experiments' || section === 'projects') return 'about';
  return section;
}

function destination(hash: string) {
  if (!work) return;
  if (!hash || hash === '#top') return '';
  if (hash === '#work' || hash === '#contact' || sections.some(el => hash === '#' + el.id)) return hash.slice(1);
}

let workOffset = 0;
let requested = location.hash ? destination(location.hash) : undefined;
let previous: string | undefined;
let previousQuery: string | undefined;
function syncNav() {
  const visible = currentSection();
  if (visible === requested) requested = undefined;
  const section = requested ?? visible;
  if (previous === section && previousQuery === location.search) return;
  const active = activeLink(section);
  if (previous === undefined || activeLink(previous) !== active) {
    for (const link of links) {
      if (link.dataset.section === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  previous = section;
  previousQuery = location.search;
  updateLanguages(section);
}

function releaseDestination() {
  if (requested === undefined) return;
  requested = undefined;
  syncNav();
}

function resumeManualScroll() {
  if (requested === undefined) return;
  // Stop the browser's smooth anchor scroll where the visitor took over.
  window.scrollTo({ top: window.scrollY, behavior: 'instant' });
  releaseDestination();
}

function measureNav() {
  if (work) workOffset = parseFloat(getComputedStyle(work).scrollMarginTop);
  syncNav();
}
measureNav();
window.addEventListener('scroll', syncNav, { passive: true });
window.addEventListener('hashchange', () => {
  requested = destination(location.hash);
  syncNav();
});
window.addEventListener('pageshow', measureNav);
window.addEventListener('resize', measureNav);
new ResizeObserver(measureNav).observe(document.getElementById('main')!);
if (work) {
  // Mark the chosen link straight away, skipping sections crossed en route.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const href = (event.target as Element).closest('a')?.getAttribute('href');
    if (!href?.startsWith('#')) return;
    requested = destination(href);
    syncNav();
  });
  document.addEventListener('scrollend', releaseDestination);
  window.addEventListener('wheel', (event) => {
    if (event.deltaY && !event.ctrlKey) resumeManualScroll();
  }, { passive: true });
  window.addEventListener('touchmove', resumeManualScroll, { passive: true });
  window.addEventListener('keydown', (event) => {
    if (!event.defaultPrevented && ['PageDown', 'PageUp', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' '].includes(event.key)) {
      resumeManualScroll();
    }
  });

  // The gallery updates its selection and URL without navigating to another page.
  new MutationObserver(syncNav).observe(work, { attributes: true, attributeFilter: ['data-view'] });
}

// The native disclosure and its language links also work without JavaScript.
const picker = masthead.querySelector<HTMLDetailsElement>('.language-compact')!;
const toggle = picker.querySelector<HTMLElement>('summary')!;
const options = Array.from(picker.querySelectorAll<HTMLAnchorElement>('a'));

for (const link of document.querySelectorAll<HTMLAnchorElement>('.languages a[hreflang], #lang-list a[hreflang]')) {
  link.addEventListener('click', () => {
    document.cookie = `fvila_lang=${link.hreflang}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`;
  });
}

toggle.addEventListener('click', (event) => {
  if (event.detail !== 0 || picker.open) return;
  event.preventDefault();
  picker.open = true;
  options.find((link) => link.hasAttribute('aria-current'))?.focus({ preventScroll: true });
});

picker.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && picker.open) {
    event.preventDefault();
    picker.open = false;
    toggle.focus({ preventScroll: true });
    return;
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const index = options.findIndex((link) => link === document.activeElement);
  const last = options.length - 1;
  let next = 0;
  if (event.key === 'End') next = last;
  if (event.key === 'ArrowUp') next = index <= 0 ? last : index - 1;
  if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
  picker.open = true;
  options[next].focus({ preventScroll: true });
});

function closeOutside(event: Event) {
  if (picker.open && event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
matchMedia('(max-width: 700px)').addEventListener('change', () => { picker.open = false; });
