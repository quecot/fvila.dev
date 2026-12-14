export type Step = {
  index: number;
  value: number;
  kind: 'place' | 'guess' | 'backtrack';
};

const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const allDigits = 0b11_1111_1110; // Bit n represents digit n. Zero means empty.

// The 27 units are rows 0–8, columns 9–17 and boxes 18–26.
const units = Array.from(
  { length: 81 },
  (_, i) => [Math.floor(i / 9), 9 + (i % 9), 18 + 3 * Math.floor(i / 27) + Math.floor((i % 9) / 3)] as const,
);

function isDigit(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= 9;
}

/** Include the first occurrence of a duplicate as well as every subsequent one. */
export function conflicts(board: readonly number[]): Set<number> {
  const result = new Set<number>();
  const first = new Int16Array(27 * 10).fill(-1);
  for (let i = 0; i < board.length; i++) {
    const digit = board[i];
    if (digit === 0) continue;
    if (!isDigit(digit) || i >= 81) {
      result.add(i);
      continue;
    }
    for (const unit of units[i]) {
      const key = 10 * unit + digit;
      if (first[key] === -1) first[key] = i;
      else {
        result.add(first[key]);
        result.add(i);
      }
    }
  }
  return result;
}

function occupancy(board: readonly number[]) {
  if (board.length !== 81) return null;
  const used = new Uint16Array(27);
  for (let i = 0; i < 81; i++) {
    const digit = board[i];
    if (digit === 0) continue;
    if (!isDigit(digit)) return null;
    for (const unit of units[i]) used[unit] |= 1 << digit;
  }
  return used;
}

function options(used: Uint16Array, i: number) {
  const [row, column, box] = units[i];
  return allDigits & ~(used[row] | used[column] | used[box]);
}

/** Legal pencil marks in ascending order, independent of the eventual solution. */
export function candidates(board: readonly number[], index: number): number[] {
  if (!Number.isInteger(index) || index < 0 || index >= 81 || board[index] !== 0) return [];
  const used = occupancy(board);
  if (!used) return [];
  const mask = options(used, index);
  return digits.filter((digit) => mask & (1 << digit));
}

export function isSolved(board: readonly number[]): boolean {
  return board.length === 81 && !board.includes(0) && conflicts(board).size === 0;
}

/** A replayable search trace. A failed branch is undone one cell at a time, in reverse order. */
export function solve(board: readonly number[]): Step[] | null {
  const used = occupancy(board);
  if (!used || conflicts(board).size) return null;

  const grid = board.slice();
  const steps: Step[] = [];

  function search(masks: Uint16Array): boolean {
    // Breaking ties in reading order keeps the same input and animation in sync.
    let index = -1;
    let fewest = 10;
    let choices = 0;
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== 0) continue;
      const available = options(masks, i);
      if (!available) return false;
      let count = 0;
      for (let bits = available; bits; bits &= bits - 1) count++;
      if (count < fewest) {
        index = i;
        choices = available;
        fewest = count;
      }
    }
    if (index === -1) return true;

    for (const value of digits) {
      const bit = 1 << value;
      if (!(choices & bit)) continue;
      grid[index] = value;
      for (const unit of units[index]) masks[unit] |= bit;
      steps.push({ index, value, kind: fewest === 1 ? 'place' : 'guess' });
      if (search(masks)) return true;

      grid[index] = 0;
      for (const unit of units[index]) masks[unit] &= ~bit;
      steps.push({ index, value: 0, kind: 'backtrack' });
    }
    return false;
  }

  return search(used) ? steps : null;
}
