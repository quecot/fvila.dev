import graph from '../../apps/graph/public/og.png?url';
import minqda from '../../apps/minqda/public/og.png?url';
import emociones from '../../apps/emociones-tac/public/cover.png?url';
import sudoku from '../../apps/sudoku/public/cover.png?url';
import snake from '../../apps/snake/public/cover.png?url';
import { snakePreview, snakeSite } from '../data/earlier';
import cv from '../assets/link-cards/cv.png?url';
import studio from '../assets/link-cards/vila-subias.png?url';

// Bundle the URLs only. Each image loads on demand from this site.
const files = import.meta.glob<string>('../assets/link-cards/covers/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const cover = (name: string) => files[`../assets/link-cards/covers/${name}.webp`];
const covers = new Map([
  ['edgedb-graph.francescvilasubias.workers.dev/', graph],
  ['minqda.fvila.dev/', minqda],
  ['emociones-tac.francescvilasubias.workers.dev/', emociones],
  ['sudoku.fvila.dev/', sudoku],
  [new URL(snakeSite).host + '/', snake],
  [new URL(snakePreview).host + '/', snake],
  ['cv.fvila.dev/', cv],
  ['salmonvisuals.com/', cover('salmon-visuals')],
  ['colorsandco.es/', cover('colors-co')],
  ['colorsandco.es/colors/impulse-orange/', cover('impulse-orange')],
  ['viernesdesign.com/', cover('viernes-studio')],
  ['amari-kogyo-preview.francescvilasubias.workers.dev/', cover('amari-kogyo')],
  ['blaze-prodstuff.xyz/', cover('blaze')],
  ['nicolaualvarez.com/', cover('nicolau-alvarez')],
  ['hook-crane.pages.dev/', cover('hook')],
  ['sunshine-kart-gemini.pages.dev/', cover('sunshine-kart')],
  ['sunset-kart-codex.pages.dev/', cover('sunset-kart')],
  ['magaruneko.pages.dev/', cover('magaruneko')],
  ['www.youtube.com/channel/UCHgjbN8DD3U5-UGW6RLG8sQ', cover('youtube')],
  ['github.com/quecot/', cover('github')],
  ['github.com/quecot/yomi', '/og/20261214/yomi.jpg'],
  // Use portfolio artwork when the destination has no usable public image.
  ['adriaruval.xyz/', '/og/20261214/adria-ruval.jpg'],
  ['labs.google.com/pillowfort/title/23bd1c5f-ac7d-462e-b7c9-d6492247c263', '/og/20261214/fuji-torii-shrine.jpg'],
  ['www.linkedin.com/in/francesc-vila-full-stack-engineer/', '/work/francesc.webp'],
]);

function previewFor(link: HTMLAnchorElement) {
  const { hostname, pathname, searchParams } = new URL(link.href);
  if (hostname === 'vilasubias.studio') return studio;
  if (hostname === 'www.youtube.com' && pathname === '/watch') {
    return cover('youtube-' + searchParams.get('v'));
  }
  return covers.get(hostname + pathname);
}

const main = document.getElementById('main')!;
const masthead = document.querySelector<HTMLElement>('.masthead')!;
const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
type Preview = { link: HTMLAnchorElement; image: HTMLImageElement; card: HTMLElement };
let active: Preview | undefined;
let timer = 0;

function hide() {
  window.clearTimeout(timer);
  active?.card.removeAttribute('data-open');
  active = undefined;
}

function position({ link, image, card }: Preview) {
  // Maps stay inside the text span so the flag and clock don't affect centering.
  if (card !== image) {
    if (!link.getClientRects().length || !card.offsetHeight) return false;
    if (masthead.contains(link)) return true;
    const label = card.parentElement!.getBoundingClientRect();
    const portrait = link.closest('.portrait')?.querySelector(':scope > img')?.getBoundingClientRect();
    if (!portrait) return false;
    const header = masthead.getBoundingClientRect().bottom + 8;
    if (label.top < header || label.top >= innerHeight) return false;

    // Keep the map centered on the translation, with room inside the photo on both edges.
    const inset = 12;
    const center = label.left + label.width / 2;
    const space = Math.min(center - portrait.left, portrait.right - center) - inset;
    const bottom = portrait.bottom - inset;
    card.style.setProperty('--map-limit', 2 * space + 'px');
    card.style.setProperty('--map-gap', label.top - bottom + 'px');
    const below = bottom - card.offsetHeight < header;
    if (below && label.bottom + card.offsetHeight > innerHeight) return false;
    card.toggleAttribute('data-below', below);
    return true;
  }
  const bounds = main.getBoundingClientRect();
  const rect = link.getBoundingClientRect();
  const header = masthead.getBoundingClientRect().bottom + 8;
  const gap = 12;
  // Tighten the gap before flipping the card below the link.
  const above = rect.top - header - gap / 2;
  const below = innerHeight - rect.bottom - gap - 16;
  const ratio = Math.max(1, image.naturalWidth / image.naturalHeight);
  const profile = ratio === 1;
  const width = Math.min(profile ? 160 : 260, bounds.width, Math.floor(Math.max(above, below) * ratio));
  if (width < (profile ? 96 : 160) || rect.top >= innerHeight || rect.bottom <= header) return false;

  const height = width / ratio;
  const under = above < height;
  const center = rect.left + rect.width / 2;
  const left = Math.max(bounds.left, Math.min(center - width / 2, bounds.right - width));
  const top = under ? rect.bottom + gap : Math.max(header, rect.top - height - gap);
  image.toggleAttribute('data-profile', profile);
  image.toggleAttribute('data-below', under);
  image.style.width = width + 'px';
  image.style.left = Math.round(left) + 'px';
  image.style.top = Math.round(top) + 'px';
  image.style.setProperty('--pivot', Math.round(center - left) + 'px');
  return true;
}

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="https://"]')) {
  const map = link.querySelector<HTMLElement>('[data-map]');
  const src = map?.dataset.map ?? previewFor(link);
  if (!src) continue;

  const image = new Image();
  const card = map ?? image;
  if (!map) image.className = 'link-card';
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  image.draggable = false;

  const show = (delay: number) => {
    if (active?.link === link) return;
    hide();
    const preview = { link, image, card };
    active = preview;
    timer = window.setTimeout(async () => {
      if (!image.src) {
        image.src = src;
        (map ?? document.body).append(image);
      }
      try { await image.decode(); } catch {
        if (active === preview) hide();
        return;
      }
      if (active !== preview) return;
      if (!position(preview)) return hide();
      card.setAttribute('data-open', '');
    }, delay);
  };

  const dismiss = () => { if (active?.link === link) hide(); };
  link.addEventListener('pointerenter', (event) => {
    if (hover.matches && event.pointerType !== 'touch') show(150);
  });
  link.addEventListener('pointerleave', dismiss);
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(0); });
  link.addEventListener('blur', dismiss);
  link.addEventListener('click', dismiss);
}

function reposition() {
  if (active?.card.hasAttribute('data-open') && !position(active)) hide();
}
window.addEventListener('scroll', reposition, { passive: true });
document.getElementById('earlier-list')?.addEventListener('scroll', hide, { passive: true });
window.addEventListener('resize', reposition);
window.addEventListener('blur', hide);
window.addEventListener('pagehide', hide);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });
