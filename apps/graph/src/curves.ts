import { compile, sample, type Curve } from './math';

export const initial = 'sin(x) + 0.5sin(3x)';
export const examples = [initial, 'x² − 4', 'cos(x²)', 'sin(x) / x', '1 / x', 'sqrt(x)'];
const library = {
  Wave: [
    initial,
    'sin(x)',
    'cos(x)',
    'sin(2x)',
    'cos(2x)',
    'sin(3x)',
    'cos(3x)',
    'sin(x / 2)',
    'cos(x / 2)',
    'sin(x + 1)',
    'sin(x) + cos(x)',
    'sin(x) + sin(2x)',
    'sin(x) − sin(3x) / 3',
    'sin(x) + sin(3x) / 3',
    'sin(x) + 0.3cos(4x)',
    'cos(x) + cos(3x) / 2',
    'sin(x)³',
    'cos(x)³',
    'sin(x)²',
    'cos(x)²',
    'abs(sin(x))',
    'abs(cos(x))',
    'tan(x)',
    'sin(x)cos(x)',
    'sin(x²)',
    'cos(x²)',
    'sin(pi*x)',
    'sin(x² / 2)',
    'cos(x² / 2)',
    'sin(x) + cos(2x)',
  ],
  'Modulated wave': [
    'sin(x) / x',
    'sin(2x) / x',
    'sin(3x) / x',
    'cos(x) / x',
    'x sin(x)',
    'x cos(x)',
    'sin(x) / (1 + x²)',
    'sin(3x) / (1 + x²)',
    'cos(x) / (1 + x²)',
    'exp(-abs(x))sin(4x)',
    'cos(x)sin(3x)',
    'sin(x) + x / 3',
  ],
  Polynomial: [
    'x',
    '-x',
    '2x + 1',
    'x / 2',
    'x²',
    'x² + 2',
    'x² / 2',
    '-x²',
    'x² − 4',
    '(x − 1)²',
    '(x + 2)²',
    '1 − x²',
    'x³',
    'x³ − 3x',
    'x³ − 12x',
    'x⁴',
    'x⁴ − 25x²',
    'x⁵',
    'x² / 3 + x',
  ],
  Root: [
    'sqrt(x)',
    'sqrt(2x)',
    'sqrt(x) + 1',
    'x^0.4',
    'sqrt(x + 2)',
    'sqrt(abs(x))',
    'sqrt(16 − x²)',
    'cbrt(x)',
    'sqrt(1 + x²)',
  ],
  Rational: [
    '1 / x',
    '2 / x',
    '1 / x + x / 10',
    '1 / x³',
    '1 / x²',
    '1 / (x + 1)',
    '1 / (x − 1)',
    '1 / (1 + x²)',
    'x / (1 + x²)',
    'x² / (1 + x²)',
    '1 / (x² − 4)',
    '1 / (1 + abs(x))',
  ],
  Exponential: [
    'exp(x)',
    'exp(-x)',
    'exp(-x²)',
    'exp(-x² / 4)',
    'exp(-abs(x))',
    '2^x',
    '2^(-x)',
    '1 / (1 + exp(-x))',
    'cosh(x)',
    'tanh(x)',
    'sinh(x)',
  ],
  Logarithm: ['ln(x)', 'ln(x + 1)', 'ln(1 + x²)', 'log10(x)', 'ln(abs(x))'],
  Piecewise: [
    'abs(x)',
    '-abs(x)',
    'abs(x − 2)',
    'abs(x² − 4)',
    'floor(x)',
    'round(x)',
    'sign(x)',
    '0',
    '1',
    '-1',
    '2',
  ],
  'Inverse trig': ['atan(x)', 'asin(x)', 'acos(x)'],
};

function vector(fn: Curve) {
  // Normalize using a robust scale, keeping genuine gaps separate from poles.
  const raw = sample(fn, 6, 240);
  const sizes = raw
    .filter(Number.isFinite)
    .map(Math.abs)
    .sort((a, b) => a - b);
  const scale = sizes[Math.floor(sizes.length * 0.95)] || 1;
  return raw.map((v) => (Number.isFinite(v) ? Math.atan(v / scale) + 0.08 * Math.atan(v) : NaN));
}
function distance(a: number[], b: number[]) {
  let score = 0;
  for (let i = 0; i < a.length; i++) {
    const validA = Number.isFinite(a[i]),
      validB = Number.isFinite(b[i]);
    if (validA !== validB) score += 2;
    else if (validA) score += (a[i] - b[i]) ** 2;
  }
  return score;
}
const catalog = Object.entries(library).flatMap(([family, items]) =>
  items.map((label) => {
    const fn = compile(label);
    return { family, label, fn, values: vector(fn) };
  }),
);
export function similar(fn: Curve) {
  const query = vector(fn);
  return catalog
    .map((entry) => ({ ...entry, score: distance(query, entry.values) }))
    .filter((entry) => entry.score > 1e-10)
    .sort((a, b) => a.score - b.score)
    .slice(0, 4);
}
