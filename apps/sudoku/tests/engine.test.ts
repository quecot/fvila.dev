import { describe, expect, test } from 'bun:test';
import { candidates, conflicts, isSolved, solve, type Step } from '../src/lib/engine';
import { puzzles } from '../src/lib/puzzles';

const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const boardFor = (index: number) => Array.from(puzzles[index], Number);
const empty = () => Array<number>(81).fill(0);

// A separate reference implementation checks the engine without relying on its masks.
function legal(board: readonly number[], index: number) {
  if (board[index]) return [];
  const row = Math.floor(index / 9);
  const col = index % 9;
  const corner = Math.floor(row / 3) * 27 + Math.floor(col / 3) * 3;
  const used = new Set<number>();
  for (let n = 0; n < 9; n++) {
    used.add(board[row * 9 + n]);
    used.add(board[n * 9 + col]);
    used.add(board[corner + Math.floor(n / 3) * 9 + (n % 3)]);
  }
  return digits.filter((n) => !used.has(n));
}

function replay(input: readonly number[], steps: readonly Step[]) {
  const board = input.slice();
  const history: number[] = [];
  const stack: number[] = [];
  for (const { index, value, kind } of steps) {
    expect(input[index]).toBe(0);
    history.push(board[index]);
    if (kind === 'backtrack') {
      expect(value).toBe(0);
      expect(board[index]).not.toBe(0);
      expect(stack.pop()).toBe(index);
    } else {
      expect(board[index]).toBe(0);
      const choices = legal(board, index);
      expect(choices).toContain(value);
      expect(kind).toBe(choices.length === 1 ? 'place' : 'guess');
      if (kind === 'guess') {
        const sizes = board.flatMap((d, i) => (d ? [] : [legal(board, i).length]));
        expect(choices.length).toBe(Math.min(...sizes));
      }
      stack.push(index);
    }
    board[index] = value;
  }
  expect(isSolved(board)).toBe(true);
  expect(stack.length).toBe(input.filter((d) => d === 0).length);
  const result = board.slice();
  for (let i = steps.length - 1; i >= 0; i--) {
    expect(board[steps[i].index]).toBe(steps[i].value);
    board[steps[i].index] = history[i];
  }
  expect(board).toEqual(input);
  return result;
}

describe('Board rules', () => {
  test('each pair of equal digits conflicts exactly when the cells share a unit', () => {
    const board = empty();
    for (let i = 0; i < 81; i++) {
      board[i] = 6;
      for (let j = i + 1; j < 81; j++) {
        const peer = !legal(board, j).includes(6);
        board[j] = 6;
        expect(conflicts(board)).toEqual(peer ? new Set([i, j]) : new Set());
        board[j] = 0;
      }
      board[i] = 0;
    }
  });

  test('every copy of repeated digits is marked, including crossings and triples', () => {
    const board = empty();
    for (const i of [0, 4, 8, 36, 80]) board[i] = 7;
    board[10] = board[20] = 9;
    board[40] = 4;
    expect(conflicts(board)).toEqual(new Set([0, 4, 8, 36, 80, 10, 20]));
    expect(solve(board)).toBeNull();
    expect(isSolved(board)).toBe(false);
    board[0] = board[8] = board[20] = 0;
    expect(conflicts(board).size).toBe(0);
  });

  test('pencil marks consider row, box and column, ignore blanks and never overwrite a digit', () => {
    const board = empty();
    expect(candidates(board, 40)).toEqual(digits);
    board[36] = 2;
    board[4] = 5;
    board[30] = 8;
    expect(candidates(board, 40)).toEqual([1, 3, 4, 6, 7, 9]);
    expect(candidates(board, 36)).toEqual([]);
    for (const i of [-1, 81, 1.2, NaN]) expect(candidates(board, i)).toEqual([]);
    const notes = candidates(board, 40);
    notes.pop();
    expect(candidates(board, 40)).toContain(9);
  });

  test('malformed grids and non-digits are rejected, including holes in a sparse array', () => {
    const invalid = [empty().slice(1), [...empty(), 0], new Array<number>(81)];
    for (const value of [-1, 10, 1.5, NaN, Infinity]) {
      const board = empty();
      board[80] = value;
      invalid.push(board);
    }
    for (const board of invalid) {
      expect(isSolved(board)).toBe(false);
      expect(candidates(board, 0)).toEqual([]);
      expect(solve(board)).toBeNull();
    }
  });

  test('dead ends can be immediate or several trials away without any repeated digits', () => {
    const blocked = empty();
    blocked.splice(0, 8, ...digits.slice(0, 8));
    blocked[17] = 9;
    expect(conflicts(blocked).size).toBe(0);
    expect(candidates(blocked, 8)).toEqual([]);
    expect(solve(blocked)).toBeNull();

    const wrong = boardFor(32);
    expect(candidates(wrong, 1)).toEqual([3, 9]);
    wrong[1] = 3;
    expect(conflicts(wrong).size).toBe(0);
    expect(wrong.every((value, i) => value || legal(wrong, i).length)).toBe(true);
    expect(solve(Object.freeze(wrong))).toBeNull();
  });
});

describe('Reproducible solver', () => {
  test('the original collection contains 49 distinct grids in first-occurrence order', () => {
    expect(puzzles).toHaveLength(49);
    expect(new Set(puzzles).size).toBe(49);
    for (const puzzle of puzzles) expect(puzzle).toMatch(/^\d{81}$/);
    expect(puzzles[0]).toStartWith('003020600900305001');
    expect(puzzles[48]).toStartWith('300200000000107000');
  });

  test('the opening example shows a real reversible branch early in the animation', () => {
    const trace = solve(boardFor(32))!;
    expect(trace).toHaveLength(79);
    expect(trace[0]).toEqual({ index: 1, value: 3, kind: 'guess' });
    expect(trace.findIndex((s) => s.kind === 'backtrack')).toBe(6);
    expect(trace.filter((s) => s.kind === 'backtrack')).toHaveLength(15);
  });

  test('manual progress survives an impossible continuation and can be resumed after a correction', () => {
    const board = boardFor(32);
    board[1] = 9;
    board[5] = 3;
    board[18] = 1;
    expect(candidates(board, 3)).toEqual([1, 4]);
    board[3] = 4;
    const before = board.slice();
    expect(solve(board)).toBeNull();
    expect(board).toEqual(before);
    board[3] = 1;
    const trace = solve(Object.freeze(board))!;
    expect(trace).toHaveLength(45);
    replay(board, trace);
  });

  test('an empty board has a solution, a completed one takes no steps, and a full invalid grid fails', () => {
    const blank = Object.freeze(empty());
    const finished = replay(blank, solve(blank)!);
    expect(solve(finished)).toEqual([]);
    const last = finished[80];
    finished[80] = 0;
    expect(solve(finished)).toEqual([{ index: 80, value: last, kind: 'place' }]);
    finished[80] = finished[79];
    expect(isSolved(finished)).toBe(false);
    expect(solve(finished)).toBeNull();
  });

  test('every step of every puzzle can be applied and undone with the input untouched', () => {
    for (const puzzle of puzzles) {
      const board = Object.freeze(Array.from(puzzle, Number));
      expect(conflicts(board).size).toBe(0);
      expect(isSolved(board)).toBe(false);
      const steps = solve(board);
      expect(steps).not.toBeNull();
      expect(solve(board)).toEqual(steps);
      const solved = replay(board, steps!);
      expect(solve(solved)).toEqual([]);
      expect(board.join('')).toBe(puzzle);
    }
  });

  test('every locally legal manual entry stays fixed or leads to an impossible grid', () => {
    let correct = 0;
    let impossible = 0;
    for (const puzzle of puzzles) {
      const board = Array.from(puzzle, Number);
      const solution = board.slice();
      for (const step of solve(board)!) solution[step.index] = step.value;
      for (let i = 0; i < 81; i++) {
        const notes = candidates(board, i);
        expect(notes).toEqual(legal(board, i));
        for (const choice of notes) {
          const manual = board.slice();
          manual[i] = choice;
          const trace = solve(Object.freeze(manual));
          if (choice === solution[i]) {
            expect(trace).not.toBeNull();
            expect(trace!.some((s) => manual[s.index] !== 0)).toBe(false);
            const end = manual.slice();
            for (const step of trace!) end[step.index] = step.value;
            expect(end).toEqual(solution);
            correct++;
          } else {
            expect(trace).toBeNull();
            impossible++;
          }
        }
      }
    }
    expect(correct).toBe(2577);
    expect(impossible).toBe(6165);
  });
});
