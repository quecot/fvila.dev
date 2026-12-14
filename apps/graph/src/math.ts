export type Curve = (x: number) => number;
const functions = new Map<string, Curve>([
  ['sin', Math.sin],
  ['cos', Math.cos],
  ['tan', Math.tan],
  ['asin', Math.asin],
  ['acos', Math.acos],
  ['atan', Math.atan],
  ['sinh', Math.sinh],
  ['cosh', Math.cosh],
  ['tanh', Math.tanh],
  ['sqrt', Math.sqrt],
  ['cbrt', Math.cbrt],
  ['abs', Math.abs],
  ['exp', Math.exp],
  ['log', Math.log],
  ['ln', Math.log],
  ['log10', Math.log10],
  ['log2', Math.log2],
  ['floor', Math.floor],
  ['ceil', Math.ceil],
  ['round', Math.round],
  ['sign', Math.sign],
]);

// Parse once into arithmetic closures. Only the functions above can be called.
export function compile(raw: string): Curve {
  if (raw.length > 160) throw Error('Use at most 160 characters.');
  const input = raw
    .trim()
    .toLowerCase()
    .replace(/^(?:y|f\(\s*x\s*\))\s*=\s*/, '')
    .replaceAll('π', ' pi ')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('²', '^2')
    .replaceAll('³', '^3')
    .replaceAll('⁴', '^4')
    .replaceAll('⁵', '^5')
    .replaceAll('**', '^');
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|log10|log2|[a-z]+|[^\s]/g) ?? [];
  if (!tokens.length) throw Error('Enter a function of x, like sin(x).');
  let index = 0;
  const peek = () => tokens[index] ?? '';
  function atom(): Curve {
    const token = tokens[index++];
    if (!token) throw Error('Finish the expression after the operator.');
    if (token === '-' || token === '+') {
      const value = expression(3);
      return token === '-' ? (x) => -value(x) : value;
    }
    if (token === 'x') return (x) => x;
    if (token === 'pi') return () => Math.PI;
    if (token === 'e') return () => Math.E;
    if (/^[\d.]/.test(token) && Number.isFinite(+token)) return () => Number(token);
    const fn = functions.get(token);
    if (fn || token === '(') {
      if (fn && tokens[index++] !== '(') throw Error('Use parentheses, like ' + token + '(x).');
      const arg = expression(0);
      if (tokens[index++] !== ')') throw Error('Add a closing parenthesis.');
      return fn ? (x) => fn(arg(x)) : arg;
    }
    throw Error('Use numbers, x and functions like sin(x) or sqrt(x).');
  }
  function expression(min: number): Curve {
    let left = atom();
    while (peek()) {
      const token = peek();
      const implicit = /^[a-z(]/.test(token);
      const op = implicit ? '*' : token;
      const precedence = op === '+' || op === '-' ? 1 : op === '*' || op === '/' ? 2 : op === '^' ? 4 : -1;
      if (precedence < min) break;
      if (!implicit) index++;
      const a = left,
        b = expression(precedence + (op === '^' ? 0 : 1));
      switch (op) {
        case '+':
          left = (x) => a(x) + b(x);
          break;
        case '-':
          left = (x) => a(x) - b(x);
          break;
        case '*':
          left = (x) => a(x) * b(x);
          break;
        case '/':
          left = (x) => a(x) / b(x);
          break;
        case '^':
          left = (x) => a(x) ** b(x);
          break;
      }
    }
    return left;
  }
  const fn = expression(0);
  if (index !== tokens.length) throw Error('Check the operators and parentheses.');
  return fn;
}

export function sample(fn: Curve, radius: number, steps: number) {
  return Array.from({ length: steps + 1 }, (_, i) => fn(radius * ((2 * i) / steps - 1)));
}
export function limits(values: number[]) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) throw Error('No real values in this range. Zoom out or try another expression.');
  // Keep the plot legible near poles without hiding narrow peaks.
  const edge = Math.floor(sorted.length * 0.025);
  let low = sorted[edge],
    high = sorted[sorted.length - edge - 1];
  if (low === high) {
    low = sorted[0];
    high = sorted[sorted.length - 1];
  }
  low = Math.min(low, 0);
  high = Math.max(high, 0);
  if (!Number.isFinite(high - low) || high - low > 1e100) throw Error('The values are too large to display.');
  if (high > low && high - low < 1e-100) throw Error('The values are too small to display.');
  const pad = (high - low || 2) * (high === low ? 0.5 : 0.15);
  return { low: low - pad, high: high + pad };
}
export function path(values: number[], width: number, height: number, range: ReturnType<typeof limits>) {
  const { low, high } = range;
  let d = '',
    last = NaN;
  for (let i = 0; i < values.length; i++) {
    const y = ((high - values[i]) / (high - low)) * height;
    if (!Number.isFinite(y) || y < -height || y > 2 * height) {
      last = NaN;
      continue;
    }
    const move = !Number.isFinite(last) || Math.abs(last - y) > height;
    d += (move ? 'M' : 'L') + ((width * i) / (values.length - 1)).toFixed(2) + ' ' + y.toFixed(2);
    last = y;
  }
  return d;
}
