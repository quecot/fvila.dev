import { describe, expect, test } from 'bun:test';
import { candidates, conflicts, isSolved, solve } from '../src/lib/engine';
import { puzzles } from '../src/lib/puzzles';
import {
  bit,
  digits,
  legacyBoard,
  move,
  opening,
  related,
  saveKey,
  Session,
  type Position,
} from '../src/lib/session';

function nuxt(puzzle = puzzles[0]) {
  return Array.from(puzzle, (value, i) => ({
    id: String(Math.floor(i / 9)) + (i % 9),
    value: value === '0' ? null : value,
    isStatement: value !== '0',
    isValid: true,
    annotations: null as string[] | null,
    collapsedIndex: 0,
  }));
}

const reload = (s: Session) => new Session(s.serialize());
const saved = (s: Session): Position => JSON.parse(s.serialize()).position;
const emptyMarks = () => Array<number>(81).fill(0);

describe('Saved positions', () => {
  test('reads every original Nuxt puzzle without treating a filled cell as a new clue', () => {
    for (const puzzle of puzzles) {
      const list = nuxt(puzzle);
      const i = puzzle.indexOf('0');
      list[i].value = '8';
      const session = new Session(null, JSON.stringify(list));
      expect(session.puzzle).toBe(puzzle);
      expect(session.given(i)).toBe(false);
      expect(session.view().values[i]).toBe(8);
      expect(session.view().centers).toEqual(emptyMarks());
      expect(session.canUndo).toBe(false);
    }
  });

  test('migrates old manual entries and pencil marks while ignoring old animation flags', () => {
    const list = nuxt();
    list[0].value = '4';
    list[0].annotations = ['9'];
    list[0].collapsedIndex = 3;
    list[1].annotations = ['8', '3', '3'];
    const raw = JSON.stringify(list);
    const session = new Session(null, raw);
    expect(session.step).toBe(0);
    expect(session.selected).toBe(1);
    expect(session.started).toBe(true);
    expect(session.view().marks.slice(0, 2)).toEqual([0, bit(3) | bit(8)]);
    expect(session.view().guesses.size).toBe(0);
    expect(legacyBoard(raw)).toEqual(saved(session));
    session.seek(session.length);
    expect(session.view().solved).toBe(true);
    session.undo();
    expect(session.view().values[0]).toBe(4);
    expect(session.view().marks[1]).toBe(bit(3) | bit(8));
    expect(reload(session).serialize()).toBe(session.serialize());
    expect(saveKey).toBe('fvila.sudoku.v1');
  });

  test('upgrades corner-only v1 positions, including both history stacks', () => {
    const before = { puzzle: opening, entries: opening, marks: emptyMarks(), selected: 1, step: 0 };
    const note = { ...before, marks: emptyMarks() };
    note.marks[1] = bit(3) | bit(9);
    const after = { ...before, entries: '69' + opening.slice(2) };
    const old = JSON.stringify({ position: note, past: [before], future: [after] });
    const s = new Session(old);
    expect(saved(s)).toEqual({ ...note, centers: emptyMarks() });
    s.undo();
    expect(saved(s)).toEqual({ ...before, centers: emptyMarks() });
    s.redo();
    s.redo();
    expect(saved(s)).toEqual({ ...after, centers: emptyMarks() });
    s.undo();
    expect(s.editMany([1, 3], 9, 'center')).toBe(true);
    const restored = reload(s);
    expect(restored.view().marks[1]).toBe(bit(3) | bit(9));
    expect(restored.view().centers[1]).toBe(bit(9));
    restored.undo();
    expect(saved(restored)).toEqual({ ...note, centers: emptyMarks() });
  });

  test('a finished Nuxt game can still be reset to the original clues and restored', () => {
    const list = nuxt();
    for (const step of solve(Array.from(puzzles[0], Number))!) {
      list[step.index].value = step.value ? String(step.value) : null;
    }
    const s = new Session(null, JSON.stringify(list));
    expect(s.view().solved).toBe(true);
    expect(s.length).toBe(0);
    expect(s.impossible).toBe(false);
    expect(s.selected).toBeGreaterThanOrEqual(0);
    s.reset();
    expect(s.view().values.join('')).toBe(puzzles[0]);
    s.undo();
    expect(s.view().solved).toBe(true);
  });

  test('rejects malformed or unrelated Nuxt storage, including non-scalar digits', () => {
    for (const raw of [null, '', '{', 'null', '{}', '[]', JSON.stringify(nuxt('0'.repeat(81)))]) {
      expect(legacyBoard(raw)).toBeNull();
    }
    for (const patch of [
      { id: '88' },
      { isStatement: 1 },
      { value: [3] },
      { value: { toString: null } },
      { annotations: [[3]] },
      { annotations: [{ toString: null }] },
      { annotations: ['10'] },
      { annotations: '1' },
      { value: null, isStatement: true },
      { value: '7', isStatement: true },
    ]) {
      const list = nuxt();
      Object.assign(list[0], patch);
      const raw = JSON.stringify(list);
      expect(legacyBoard(raw)).toBeNull();
      expect(new Session(null, raw).puzzle).toBe(opening);
    }
  });

  test('prefers the current format, restores history, and falls back to legacy for bad saves', () => {
    const legacy = JSON.stringify(nuxt());
    const s = new Session();
    s.select(1);
    s.edit(9);
    s.select(5);
    s.edit(3, true);
    s.seek(5);
    s.reset();
    s.undo();
    const text = s.serialize();
    const restored = new Session(text, legacy);
    expect(restored.serialize()).toBe(text);
    expect(restored.view()).toEqual(s.view());
    expect(restored.selected).toBe(5);
    expect(restored.step).toBe(5);
    expect(restored.canUndo && restored.canRedo).toBe(true);
    restored.redo();
    expect(restored.started).toBe(false);
    restored.undo();
    expect(restored.view()).toEqual(s.view());

    const p = saved(s);
    for (const patch of [
      { puzzle: '0'.repeat(81) },
      { entries: '0' + p.entries.slice(1) },
      { entries: p.entries.slice(1) },
      { marks: [] },
      { marks: p.marks.map((v, i) => (i === 1 ? bit(2) : v)) },
      { marks: p.marks.map((v, i) => (i === 5 ? 512 : v)) },
      { marks: Array(81).fill(-1) },
      { centers: null },
      { centers: [] },
      { centers: p.centers.map((v, i) => (i === 0 ? bit(1) : v)) },
      { centers: p.centers.map((v, i) => (i === 1 ? bit(2) : v)) },
      ...[1.5, -1, 512, '3', null, [1]].map((n) => ({ centers: p.centers.map((v, i) => (i === 5 ? n : v)) })),
      { selected: -1 },
      { selected: 81 },
      { step: 2.2 },
      { step: -1 },
    ]) {
      const invalid = JSON.stringify({ position: { ...p, ...patch } });
      expect(new Session(invalid, legacy).puzzle).toBe(puzzles[0]);
      expect(new Session(invalid).started).toBe(false);
    }
    const badHistory = JSON.stringify({ position: { ...p, step: 10000 }, past: [null, {}], future: [false] });
    const safe = new Session(badHistory);
    expect(safe.step).toBe(0);
    expect(safe.view().values[1]).toBe(9);
    expect(safe.canUndo || safe.canRedo).toBe(false);
  });
});

describe('Manual play', () => {
  test('selection wraps at the edges and ignores invalid destinations', () => {
    expect(move(0, -1, 0)).toBe(8);
    expect(move(0, 0, -1)).toBe(72);
    expect(move(80, 1, 0)).toBe(72);
    expect(move(80, 0, 1)).toBe(8);
    const s = new Session();
    s.select(11);
    for (const index of [-1, 0.5, 81, NaN, Infinity]) s.select(index);
    expect(s.selected).toBe(11);
    for (let i = 0; i < 81; i++) {
      expect([...opening].filter((_, j) => related(i, j) && i !== j)).toHaveLength(20);
    }
  });

  test('rejects edits and marks on clues, invalid input and meaningless erases without touching history', () => {
    const s = new Session();
    for (let i = 0; i < 81; i++) {
      if (opening[i] === '0') continue;
      s.select(i);
      expect(s.given(i)).toBe(true);
      const before = s.serialize();
      expect(s.edit(4)).toBe(false);
      expect(s.edit(0)).toBe(false);
      expect(s.edit(7, true)).toBe(false);
      expect(s.serialize()).toBe(before);
    }
    s.select(1);
    for (const n of [-1, 0, 0.5, 10, NaN]) expect(s.edit(n)).toBe(false);
    expect(s.canUndo).toBe(false);
    expect(s.started).toBe(false);
  });

  test('toggles notes, removes only the matching note from peers, and recovers them on undo', () => {
    const s = new Session();
    for (const index of [1, 3, 28, 9, 30]) {
      s.select(index);
      expect(s.edit(3, true)).toBe(true);
      expect(s.edit(9, true)).toBe(true);
    }
    s.select(1);
    s.edit(3, true);
    expect(s.view().marks[1]).toBe(bit(9));
    const noted = s.view();
    expect(s.edit(9)).toBe(true);
    expect(s.edit(3, true)).toBe(false);
    const changed = s.view();
    expect(changed.marks[1]).toBe(0);
    for (const index of [3, 28, 9]) expect(changed.marks[index]).toBe(bit(3));
    expect(changed.marks[30]).toBe(bit(9) | bit(3));
    s.undo();
    expect(s.view()).toEqual(noted);
    s.redo();
    expect(s.view()).toEqual(changed);
    s.edit(9);
    expect(s.view().values[1]).toBe(0);
    s.select(30);
    expect(s.edit(0)).toBe(true);
    expect(s.view().marks[30]).toBe(0);
  });

  test('distinguishes duplicates from locally legal but impossible entries and recovers after a correction', () => {
    const s = new Session();
    s.select(1);
    s.edit(6);
    expect(s.view().errors).toEqual(new Set([0, 1]));
    expect(s.impossible).toBe(true);
    s.edit(3);
    expect(s.view().errors.size).toBe(0);
    expect(s.impossible).toBe(true);
    s.seek(12);
    expect(s.step).toBe(0);
    s.edit(9);
    expect(s.impossible).toBe(false);
    s.seek(s.length);
    expect(s.view().solved).toBe(true);
    s.undo();
    expect(s.view().values[1]).toBe(9);
    expect(s.view().solved).toBe(false);
  });
});

describe('Multiple cells and independent note layers', () => {
  test('one drag creates a single undoable entry, ignoring repeats and fixed cells', () => {
    const s = new Session();
    s.select(3);
    const before = saved(s);
    expect(s.editMany([0, 1, 3, 1, 3, 2].values(), 9, 'center')).toBe(true);
    expect(s.selected).toBe(3);
    expect(s.started).toBe(true);
    const annotated = saved(s);
    expect(annotated.centers.slice(0, 4)).toEqual([0, bit(9), 0, bit(9)]);
    expect(annotated.entries).toBe(opening);
    expect(annotated.marks).toEqual(emptyMarks());
    const restored = reload(s);
    restored.undo();
    expect(saved(restored)).toEqual(before);
    expect(restored.canUndo).toBe(false);
    restored.redo();
    expect(saved(restored)).toEqual(annotated);
    restored.reset();
    expect(restored.started).toBe(false);
    expect(restored.view().centers).toEqual(emptyMarks());
    restored.undo();
    expect(saved(restored)).toEqual(annotated);
    restored.next();
    expect(restored.view().centers).toEqual(emptyMarks());
    restored.undo();
    expect(saved(restored)).toEqual(annotated);
  });

  test('partially marked sets fill first, then clear, independently for corners and centers', () => {
    const s = new Session();
    s.editMany([1], 9, 'value');
    const mixed = new Set([0, 1, 3, 5]);
    for (const mode of ['corner', 'center'] as const) {
      s.editMany([3], 3, mode);
      s.editMany(mixed, 3, mode);
      s.editMany(mixed, 1, mode);
    }
    const both = bit(1) | bit(3);
    for (const masks of [s.view().marks, s.view().centers])
      expect(masks.slice(0, 6)).toEqual([0, 0, 0, both, 0, both]);
    s.editMany(mixed, 3, 'center');
    expect(s.view().marks[3]).toBe(both);
    expect(s.view().centers[3]).toBe(bit(1));
    expect(s.view().centers[5]).toBe(bit(1));
    s.editMany(mixed, 1, 'corner');
    expect(s.view().marks[5]).toBe(bit(3));
    expect(s.view().centers[5]).toBe(bit(1));
    expect(s.view().values[1]).toBe(9);
    expect(s.editMany([0, 1], 1, 'center')).toBe(false);
  });

  test('mixed values are replaced as a group and only toggle off when all match', () => {
    const s = new Session();
    s.editMany([1], 9, 'value');
    s.editMany([3], 1, 'value');
    const before = s.view();
    s.editMany([0, 1, 3], 9, 'value');
    expect(s.view().values.slice(0, 4)).toEqual([6, 9, 8, 9]);
    expect(s.view().errors).toEqual(new Set([1, 3]));
    s.editMany([0, 1, 3], 9, 'value');
    expect(s.view().values.join('')).toBe(opening);
    s.undo();
    expect(s.view().values.slice(0, 4)).toEqual([6, 9, 8, 9]);
    s.undo();
    expect(s.view()).toEqual(before);
  });

  test('values clear both note layers and their matching peer marks across the group', () => {
    const s = new Session();
    const marked = [1, 17, 28, 26, 7, 30];
    for (const mode of ['corner', 'center'] as const) {
      s.editMany(marked, 9, mode);
      s.editMany(marked, 3, mode);
    }
    const before = s.view();
    s.editMany([1, 17], 9, 'value');
    const after = s.view();
    for (const masks of [after.marks, after.centers]) {
      expect(marked.map((i) => masks[i])).toEqual([0, 0, bit(3), bit(3), bit(3), bit(3) | bit(9)]);
    }
    s.undo();
    expect(s.view()).toEqual(before);
    s.redo();
    expect(s.view()).toEqual(after);
  });

  test('a zero erases all editable content in one gesture regardless of mode', () => {
    for (const mode of ['value', 'corner', 'center'] as const) {
      const s = new Session();
      s.editMany([1], 9, 'value');
      s.editMany([3, 5], 3, 'center');
      s.editMany([5, 7], 4, 'corner');
      const before = s.view();
      expect(s.editMany([0, 1, 3, 5, 7], 0, mode)).toBe(true);
      expect(s.view()).toEqual(new Session().view());
      expect(s.editMany([0, 1, 3, 5, 7], 0, mode)).toBe(false);
      s.undo();
      expect(s.view()).toEqual(before);
    }
  });

  test('empty, invalid and ineligible selections never consume history or redo', () => {
    const s = new Session();
    s.editMany([1], 3, 'center');
    s.undo();
    const before = s.serialize();
    for (const mode of ['value', 'corner', 'center'] as const) {
      expect(s.editMany([], 1, mode)).toBe(false);
      expect(s.editMany([-1, 81, 0.5, NaN, 0, 2], 1, mode)).toBe(false);
      for (const n of [-1, 10, NaN, 0.5]) expect(s.editMany([1, 3], n, mode)).toBe(false);
    }
    expect(s.serialize()).toBe(before);
    s.redo();
    expect(s.view().centers[1]).toBe(bit(3));
  });
});

describe('Playback and history', () => {
  test('every forward and reverse frame matches the solver, including guesses, notes and erasures', () => {
    const s = new Session();
    for (const i of [1, 3, 5, 7]) {
      s.select(i);
      for (const digit of candidates(s.view().values, i)) s.edit(digit, true);
    }
    for (const n of [1, 3, 9]) s.editMany([1, 5, 9, 17], n, 'center');
    const initial = s.view();
    const trace = solve(initial.values)!;
    const frames = [initial];
    const values = initial.values.slice();
    const guesses = new Set<number>();
    expect(s.length).toBe(trace.length);
    for (const [k, step] of trace.entries()) {
      s.seek(k + 1);
      values[step.index] = step.value;
      if (step.kind === 'guess') guesses.add(step.index);
      else guesses.delete(step.index);
      const filtered = (masks: number[]) =>
        masks.map((mask, i) => (mask ? mask & candidates(values, i).reduce((m, d) => m | bit(d), 0) : 0));
      expect(s.latest).toEqual(step);
      expect(s.view()).toEqual({
        values,
        guesses,
        marks: filtered(initial.marks),
        centers: filtered(initial.centers),
        errors: new Set(),
        solved: k + 1 === trace.length,
      });
      frames.push(s.view());
    }
    expect(saved(s).entries).toBe(opening);
    expect(saved(s).marks).toEqual(initial.marks);
    expect(saved(s).centers).toEqual(initial.centers);
    for (let k = s.length; k >= 0; k--) {
      s.seek(k);
      expect(s.view()).toEqual(frames[k]);
      expect(s.latest).toEqual(trace[k - 1]);
    }
    s.seek(5000);
    expect(s.step).toBe(trace.length);
    s.seek(3.51);
    s.seek(NaN);
    s.seek(Infinity);
    expect(s.step).toBe(4);
    s.seek(-1);
    expect(s.view()).toEqual(initial);
  });

  test('redoing a solution never inserts an empty undo or evicts genuine moves', () => {
    const s = new Session();
    s.seek(s.length);
    for (let i = 0; i < 50; i++) {
      s.undo();
      expect(s.step).toBe(0);
      expect(s.canUndo).toBe(false);
      expect(s.canRedo).toBe(true);
      s.redo();
      expect(s.view().solved).toBe(true);
      expect(s.canRedo).toBe(false);
    }
    s.seek(0);
    expect(s.started || s.canUndo).toBe(false);
  });

  test('manual edits between playback frames can be walked backwards, saved and redone', () => {
    let s = new Session();
    s.select(1);
    const blank = saved(s);
    s.edit(9, true);
    const note = saved(s);
    s.seek(11);
    const frame = saved(s);
    expect(s.view().values[1]).toBe(3);
    expect(s.edit(9)).toBe(true);
    expect(s.step).toBe(0);
    const corrected = saved(s);
    s.seek(s.length);
    const solved = saved(s);
    for (let cycle = 0; cycle < 3; cycle++) {
      for (const previous of [corrected, frame, note, blank]) {
        s.undo();
        expect(saved(s)).toEqual(previous);
        s = reload(s);
      }
      expect(s.canUndo).toBe(false);
      for (const next of [note, frame, corrected, solved]) {
        s.redo();
        expect(saved(s)).toEqual(next);
        s = reload(s);
      }
      expect(s.canRedo).toBe(false);
    }
    s.undo();
    s.undo();
    s.seek(12);
    expect(s.canRedo).toBe(false);
    s.undo();
    s.edit(3, true);
    expect(s.canRedo).toBe(false);
  });

  test('reset and new board are undoable, and a new edit discards stale redo entries', () => {
    const s = new Session();
    s.reset();
    expect(s.canUndo).toBe(false);
    s.select(1);
    s.edit(9, true);
    s.seek(6);
    const frame = s.view();
    s.reset();
    expect(s.started).toBe(false);
    expect(s.view().marks).toEqual(emptyMarks());
    expect(s.puzzle).toBe(opening);
    s.undo();
    expect(s.view()).toEqual(frame);
    s.next();
    expect(s.canRedo).toBe(false);
    expect(s.started).toBe(false);
    const next = s.puzzle;
    expect(next).not.toBe(opening);
    expect(puzzles).toContain(next);
    s.undo();
    expect(s.view()).toEqual(frame);
    s.redo();
    expect(s.puzzle).toBe(next);
    s.undo();
    s.select(1);
    s.edit(9);
    expect(s.canRedo).toBe(false);
  });

  test('scrubbing backwards clears a stale redo, even when returning to the same empty square', () => {
    const s = new Session();
    s.select(1);
    s.seek(1);
    s.edit(3);
    s.undo();
    expect(s.canRedo).toBe(true);
    s.seek(0);
    expect(s.canRedo).toBe(false);
    expect(s.started).toBe(false);
  });

  test('history is capped, and views do not leak mutable references into the session', () => {
    const s = new Session();
    s.select(1);
    for (let i = 0; i < 52; i++) s.edit(9, true);
    expect(JSON.parse(s.serialize()).past).toHaveLength(40);
    for (let i = 0; i < 40; i++) s.undo();
    expect(s.canUndo).toBe(false);
    expect(JSON.parse(s.serialize()).future).toHaveLength(40);
    const view = s.view();
    view.values.fill(1);
    view.marks.fill(511);
    view.centers.fill(511);
    view.guesses.add(0);
    view.errors.add(8);
    expect(s.view()).toEqual(new Session().view());
    s.seek(1);
    const step = s.latest!;
    step.index = 0;
    step.value = 9;
    expect(s.latest!.index).toBe(1);
    expect(s.view().values[0]).toBe(+opening[0]);
  });

  test('mixed operations preserve givens, cursor bounds and reloadability', () => {
    let seed = 83;
    function random(n: number) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((n * seed) / 4294967296);
    }
    const s = new Session();
    for (let i = 0; i < 300; i++) {
      switch (random(11)) {
        case 0:
          s.reset();
          break;
        case 1:
          s.undo();
          break;
        case 2:
          s.redo();
          break;
        case 3:
          s.seek(random(s.length + 1));
          break;
        case 4:
          s.seek(s.step - 1);
          break;
        case 5:
          s.seek(s.step + 1);
          break;
        case 6:
        case 7:
        case 8:
          s.editMany(
            [random(81), random(81), random(81)],
            random(10),
            (['value', 'corner', 'center'] as const)[random(3)],
          );
          break;
        default:
          s.select(random(81));
          s.edit(digits[random(9)], random(2) === 1);
      }
      const current = s.view();
      const restored = reload(s);
      expect(restored.view()).toEqual(current);
      expect(restored.serialize()).toBe(s.serialize());
      expect(current.solved).toBe(isSolved(current.values));
      expect(current.errors).toEqual(conflicts(current.values));
      expect(s.step >= 0 && s.step <= s.length).toBe(true);
      expect(current.values.every((d, j) => !s.given(j) || d === +s.puzzle[j])).toBe(true);
      expect(current.marks.every((m, j) => !m || !current.values[j])).toBe(true);
      expect(current.centers.every((m, j) => !m || !current.values[j])).toBe(true);
    }
  });
});
