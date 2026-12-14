import { emotions } from '../data/emotions';

export const perBlock = 4;
export const total = perBlock * emotions.length;
export const maximum = 4 * perBlock;
export const example = [13, 6, 4, 7, 2, 10, 12, 3] as const;

export type Answer = number | null;
export function valid(answer: Answer): answer is number {
  return answer !== null && Number.isInteger(answer) && answer >= 0 && answer <= 4;
}

export function count(answers: Answer[]) {
  return answers.filter(valid).length;
}

export function firstBlank(answers: Answer[], block: number) {
  const start = block * perBlock;
  for (let i = start; i < start + perBlock; i++) {
    if (!valid(answers[i])) return i;
  }
  return -1;
}

export function availableBlock(answers: Answer[]) {
  const incomplete = emotions.findIndex((_, i) => firstBlank(answers, i) !== -1);
  return incomplete < 0 ? emotions.length - 1 : incomplete;
}

export function totals(answers: Answer[]): number[] | null {
  if (answers.length !== total || count(answers) !== total) return null;
  // Each group of four items contributes equally to a single emotion.
  return emotions.map((_, index) => {
    let sum = 0;
    for (let j = 0; j < perBlock; j++) sum += answers[index * perBlock + j]!;
    return sum;
  });
}

export function explain(scores: readonly number[]) {
  const ranked = emotions.map(({ name }, index) => ({ name, index, value: scores[index] }))
    .sort((a, b) => b.value - a.value);
  const first = ranked[0];
  const tied = ranked.filter(item => item.value === first.value);
  const equal = tied.length === ranked.length;
  const connector = (names: string[]) => {
    const last = names[names.length - 1];
    return names.slice(0, -1).join(', ') + (/^i/i.test(last) ? ' e ' : ' y ') + last;
  };
  let summary: string;
  if (equal) {
    summary = 'Las ocho emociones suman la misma puntuación. Puedes explorarlas en el orden que quieras.';
  } else if (tied.length > 1) {
    summary = connector(tied.map(item => item.name.toLowerCase()));
    summary = summary.charAt(0).toUpperCase() + summary.slice(1) + ' comparten la puntuación más alta.';
  } else if (ranked[1].value > ranked[2].value) {
    const second = ranked[1].name.toLowerCase();
    summary = first.name + ' tiene la puntuación más alta, seguida de ' + second + '.';
  } else {
    summary = first.name + ' tiene la puntuación más alta en tus respuestas.';
  }
  return { summary, initial: equal ? null : first.index, ranked };
}

export type Screen = 'home' | 'example' | 'result' | number;
export function resolveScreen(hash: string, answers: Answer[]): Screen {
  if (hash === '#ejemplo') return 'example';
  if (hash === '#mapa') return count(answers) === total ? 'result' : 'home';
  const match = /^#bloque-([1-8])$/.exec(hash);
  if (match) return Math.min(Number(match[1]) - 1, availableBlock(answers));
  return 'home';
}
export function address(screen: Screen) {
  if (screen === 'home') return '';
  if (screen === 'result') return '#mapa';
  if (screen === 'example') return '#ejemplo';
  return '#bloque-' + (screen + 1);
}
