import { expect, test } from 'bun:test';
import { compile, limits, path, sample } from '../src/math';
import { examples, similar } from '../src/curves';

test('precedence, exponentiation, implicit products and pasted math', () => {
  for (const [exp, n] of [
    ['x^2 + 1', 5],
    ['-x^2', -4],
    ['x^-2', 0.25],
    ['2^3^2', 512],
    ['f(x) = 2(x+1)(x-1)', 6],
    ['y= 2x² − 3', 5],
    ['.5sin(π/2)', 0.5],
    ['log10(100) + ln(e)', 3],
    ['exp(-x²)', Math.exp(-4)],
    ['1e-2*x', 0.02],
  ] as const)
    expect(compile(exp)(2)).toBeCloseTo(n, 8);
});
test('invalid syntax, unsupported variables and executable input fail before plotting', () => {
  for (const exp of [
    '',
    'sin(',
    'x+',
    'xy',
    'x+y',
    'x=1',
    'a(x)',
    '1.2.3',
    'x)',
    'x;0',
    'window.alert(1)',
    'constructor(x)',
    'x'.repeat(161),
  ])
    expect(() => compile(exp)).toThrow();
});
test('gaps break the curve without invalid coordinates', () => {
  for (const exp of ['1/x', 'tan(x)', 'sin(x)/x', '1/(x-.333)']) {
    const points = sample(compile(exp), 6, 1600);
    const d = path(points, 800, 350, limits(points));
    expect(d.match(/M/g)!.length).toBeGreaterThanOrEqual(2);
    expect(d).not.toMatch(/NaN|Infinity/);
  }
  const root = sample(compile('sqrt(x)'), 6, 800);
  expect(path(root, 400, 240, limits(root))).toStartWith('M200.00 ');
});
test('constants have a range and unplottable data reports an error', () => {
  for (const n of [0, 1, -3, 1e-6]) {
    const { low, high } = limits([n, n, n]);
    expect(low).toBeLessThan(n);
    expect(high).toBeGreaterThan(n);
  }
  for (const exp of ['sqrt(-1)', '1/0', '1e200', '1e-300'])
    expect(() => limits(sample(compile(exp), 6, 240))).toThrow();
});
test('every preset draws immediately and finds four distinct alternatives', () => {
  for (const exp of examples) {
    const values = sample(compile(exp), 6, 800);
    expect(path(values, 400, 300, limits(values))).toContain('L');
    const results = similar(compile(exp));
    expect(new Set(results.map((m) => m.label)).size).toBe(4);
    expect(
      results.every((m, i) => m.label !== exp && m.score > 0 && (i === 0 || m.score >= results[i - 1].score)),
    ).toBe(true);
  }
  expect(similar(compile('x*x + 1'))[0].family).toBe('Polynomial');
  expect(similar(compile('x*x')).map((m) => m.label)).not.toContain('x²');
  expect(similar(compile('1/x'))[0].family).toBe('Rational');
});
