import { candidates, conflicts, solve, type Step } from './engine';
import { puzzles } from './puzzles';

// The first board has both straightforward placements and an early wrong turn.
export const opening = puzzles[32];
export const saveKey = 'fvila.sudoku.v1';
export const digits = Array.from({ length: 9 }, (_, i) => i + 1);
export const bit = (n: number) => 1 << (n - 1);
const limit = 40;
const emptyMarks = () => Array<number>(81).fill(0);
export type EditMode = 'value' | 'corner' | 'center';

export function related(i: number, j: number) {
  return (
    Math.floor(i / 9) === Math.floor(j / 9) ||
    i % 9 === j % 9 ||
    (Math.floor(i / 27) === Math.floor(j / 27) && Math.floor((i % 9) / 3) === Math.floor((j % 9) / 3))
  );
}

export function move(i: number, dx: number, dy: number) {
  return ((Math.floor(i / 9) + dy + 9) % 9) * 9 + (((i % 9) + dx + 9) % 9);
}

export interface Position {
  puzzle: string;
  entries: string;
  marks: number[];
  centers: number[];
  selected: number;
  step: number;
}

function fresh(puzzle: string): Position {
  const selected = puzzle[40] === '0' ? 40 : puzzle.indexOf('0');
  return { puzzle, entries: puzzle, marks: emptyMarks(), centers: emptyMarks(), selected, step: 0 };
}

function readPosition(value: unknown): Position | null {
  if (!value || typeof value !== 'object') return null;
  // Earlier v1 saves have only corner marks. Upgrade the undo/redo snapshots too.
  const { puzzle, entries, marks, centers = emptyMarks(), selected, step } = value as Position;
  if (!puzzles.includes(puzzle) || typeof entries !== 'string' || !/^[0-9]{81}$/.test(entries)) return null;
  if (!Number.isInteger(selected) || selected < 0 || selected >= 81 || !Number.isInteger(step) || step < 0)
    return null;
  if (!Array.isArray(marks) || marks.length !== 81 || !Array.isArray(centers) || centers.length !== 81)
    return null;
  const isMask = (mask: number) => Number.isInteger(mask) && mask >= 0 && mask <= 511;
  for (let i = 0; i < 81; i++) {
    if (puzzle[i] !== '0' && entries[i] !== puzzle[i]) return null;
    if (!isMask(marks[i]) || !isMask(centers[i])) return null;
    if (entries[i] !== '0' && (marks[i] || centers[i])) return null;
  }
  return { puzzle, entries, marks, centers, selected, step };
}

function readHistory(value: unknown): Position[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-limit)
    .map(readPosition)
    .filter((p): p is Position => p !== null);
}

function parse(text: string | null) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Read the 2023 Nuxt format only for a known board. Leave its original key intact.
export function legacyBoard(raw: string | null): Position | null {
  const list = parse(raw);
  if (!Array.isArray(list) || list.length !== 81) return null;
  const digit = (n: unknown) => (typeof n === 'string' || typeof n === 'number') && /^[1-9]$/.test(String(n));
  let puzzle = '',
    entries = '';
  const marks: number[] = [];
  for (const [i, cell] of list.entries()) {
    if (!cell || cell.id !== String(Math.floor(i / 9)) + (i % 9) || typeof cell.isStatement !== 'boolean')
      return null;
    if (cell.value === null ? cell.isStatement : !digit(cell.value)) return null;
    const value = cell.value === null ? '0' : String(cell.value);
    entries += value;
    puzzle += cell.isStatement ? value : '0';
    const annotations = cell.annotations ?? [];
    if (!Array.isArray(annotations) || annotations.some((n) => !digit(n))) return null;
    marks.push(value === '0' ? annotations.reduce((mask, n) => mask | bit(+n), 0) : 0);
  }
  if (!puzzles.includes(puzzle)) return null;
  const selected = entries.indexOf('0');
  return { ...fresh(puzzle), entries, marks, selected: selected < 0 ? 40 : selected };
}

export class Session {
  private position: Position;
  private past: Position[] = [];
  private future: Position[] = [];
  private trace: Step[] | null;
  private base: number[];

  constructor(saved: string | null = null, legacy: string | null = null) {
    const data = parse(saved);
    const restored = readPosition(data?.position);
    this.position = restored ?? legacyBoard(legacy) ?? fresh(opening);
    if (restored) {
      this.past = readHistory(data.past);
      this.future = readHistory(data.future);
    }
    this.base = Array.from(this.position.entries, Number);
    this.trace = solve(this.base);
    if (this.position.step > this.length) this.position.step = 0;
  }

  get puzzle() {
    return this.position.puzzle;
  }
  get selected() {
    return this.position.selected;
  }
  get step() {
    return this.position.step;
  }
  get length() {
    return this.trace?.length ?? 0;
  }
  get impossible() {
    return this.trace === null;
  }
  get latest() {
    const step = this.trace?.[this.step - 1];
    return step && { ...step };
  }
  get canUndo() {
    return this.step > 0 || this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  get started() {
    return (
      !!this.step ||
      this.position.entries !== this.puzzle ||
      this.position.marks.some(Boolean) ||
      this.position.centers.some(Boolean)
    );
  }
  given(i: number) {
    return this.puzzle[i] !== '0';
  }

  select(i: number) {
    if (Number.isInteger(i) && i >= 0 && i < 81) this.position = { ...this.position, selected: i };
  }

  // Playback is a reversible overlay. A seek never discards handwritten numbers or notes.
  view() {
    const values = this.base.slice();
    const guesses = new Set<number>();
    for (let k = 0; k < this.step; k++) {
      const { index, value, kind } = this.trace![k];
      values[index] = value;
      if (kind === 'guess') guesses.add(index);
      else guesses.delete(index);
    }
    const marks = this.position.marks.slice();
    const centers = this.position.centers.slice();
    if (this.step) {
      for (let i = 0; i < 81; i++) {
        if (!marks[i] && !centers[i]) continue;
        const allowed = values[i] ? 0 : candidates(values, i).reduce((m, n) => m | bit(n), 0);
        marks[i] &= allowed;
        centers[i] &= allowed;
      }
    }
    const errors = conflicts(values);
    return { values, marks, centers, guesses, errors, solved: !values.includes(0) && errors.size === 0 };
  }

  seek(n: number) {
    if (!Number.isFinite(n)) return;
    const step = Math.max(0, Math.min(this.length, Math.round(n)));
    if (step === this.position.step) return;
    this.future = [];
    this.position = { ...this.position, step };
  }

  private restore(p: Position) {
    this.position = p;
    this.base = Array.from(p.entries, Number);
    this.trace = solve(this.base);
    if (p.step > this.length) this.position = { ...p, step: 0 };
  }

  private commit(p: Position) {
    this.past.push(this.position);
    if (this.past.length > limit) this.past.shift();
    this.future = [];
    this.restore(p);
  }

  edit(n: number, pencil = false) {
    return this.editMany([this.selected], n, pencil ? 'corner' : 'value');
  }

  // Decide whether to add or remove once for the whole gesture, then commit a single undo.
  editMany(indices: Iterable<number>, n: number, mode: EditMode): boolean {
    if (!Number.isInteger(n) || n < 0 || n > 9) return false;
    if (mode !== 'value' && mode !== 'corner' && mode !== 'center') return false;
    const { values, marks, centers } = this.view();
    const annotating = n !== 0 && mode !== 'value';
    const targets = [...new Set(indices)].filter(
      (i) => Number.isInteger(i) && i >= 0 && i < 81 && !this.given(i) && (!annotating || !values[i]),
    );
    if (!targets.length) return false;
    if (annotating) {
      const layer = mode === 'center' ? centers : marks;
      const flag = bit(n);
      const remove = targets.every((i) => layer[i] & flag);
      for (const i of targets) layer[i] = remove ? layer[i] & ~flag : layer[i] | flag;
    } else {
      if (!n && !targets.some((i) => values[i] || marks[i] || centers[i])) return false;
      const value = targets.every((i) => values[i] === n) ? 0 : n;
      for (const i of targets) {
        values[i] = value;
        marks[i] = centers[i] = 0;
      }
      if (value) {
        const keep = ~bit(value);
        for (let j = 0; j < 81; j++) {
          if ((!marks[j] && !centers[j]) || !targets.some((i) => related(i, j))) continue;
          marks[j] &= keep;
          centers[j] &= keep;
        }
      }
    }
    this.commit({
      puzzle: this.puzzle,
      entries: values.join(''),
      marks,
      centers,
      selected: this.selected,
      step: 0,
    });
    return true;
  }

  // A single Undo restores the board as it was before starting the solver.
  undo() {
    const prior = this.step ? { ...this.position, step: 0 } : this.past.pop();
    if (!prior) return;
    this.future.push(this.position);
    if (this.future.length > limit) this.future.shift();
    this.restore(prior);
  }

  redo() {
    const next = this.future.pop();
    if (next) {
      // A replay overlays this position and already has an implicit undo to step zero.
      if (!next.step) {
        this.past.push(this.position);
        if (this.past.length > limit) this.past.shift();
      }
      this.restore(next);
    }
  }

  reset() {
    if (this.started) this.commit(fresh(this.puzzle));
  }

  next() {
    const index = puzzles.indexOf(this.puzzle);
    const offset = 1 + Math.floor(Math.random() * (puzzles.length - 1));
    this.commit(fresh(puzzles[(index + offset) % puzzles.length]));
  }

  serialize() {
    return JSON.stringify({ position: this.position, past: this.past, future: this.future });
  }
}
