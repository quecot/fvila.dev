import { maximum } from '../scripts/model';

// A circular bar chart. Only the radial length encodes the four-item total.
export function sector(value: number) {
  if (value <= 0) return '';
  const inner = 31;
  const outer = inner + Math.min(maximum, value) * 6.8;
  const angle = Math.PI / 8 - .018;
  const round = Math.min(10, (outer - inner) * .4);
  const point = (r: number, a: number) => [Math.sin(a) * r, -Math.cos(a) * r].map(n => n.toFixed(2)).join(' ');
  const corner = angle - round / outer;
  return [
    'M', point(inner, -angle),
    'L', point(outer - round, -angle),
    'Q', point(outer, -angle), point(outer, -corner),
    'A', outer, outer, 0, 0, 1, point(outer, corner),
    'Q', point(outer, angle), point(outer - round, angle),
    'L', point(inner, angle),
    'A', inner, inner, 0, 0, 0, point(inner, -angle), 'Z',
  ].join(' ');
}
