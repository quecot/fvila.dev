import 'fake-indexeddb/auto';
import { afterEach, expect, test } from 'bun:test';
import { addPassage, emptyProject, fromBackup, removeCode, removeSource, sample } from '../src/lib/model';
import { Conflict, databaseName, openDB, workspace } from '../src/lib/storage';
afterEach(
  () =>
    new Promise<void>((done) => {
      indexedDB.deleteDatabase(databaseName).onsuccess = () => done();
    }),
);

test('two first visits load one populated sample, with a selected, highlighted document', async () => {
  const db = await openDB();
  const other = await openDB();
  const [first, second] = await Promise.all([workspace(db), workspace(other)]);
  expect(first).toEqual(second);
  const [p] = first.projects;
  expect(p.id).toBe(first.active);
  expect(p.docs).toHaveLength(3);
  expect(p.codes).toHaveLength(5);
  expect(p.passages).toHaveLength(12);
  expect(p.docs.find((d) => d.id === p.current)?.text).toContain('river');
  expect(p.passages.filter((c) => c.doc === p.current)).toHaveLength(5);
  for (const d of p.docs)
    expect(p.passages.some((h) => h.doc === d.id && d.text.slice(h.start, h.end))).toBe(true);
  first.projects[0].name = 'My project';
  await workspace(db, first);
  await expect(workspace(other, second)).rejects.toBeInstanceOf(Conflict);
  db.close();
  other.close();
  const fresh = await openDB();
  const again = await workspace(fresh);
  expect(again.projects.map((p) => p.name)).toEqual(['My project']);
  await workspace(fresh, { revision: again.revision, projects: [] });
  expect((await workspace(fresh)).projects).toHaveLength(0);
  fresh.close();
});
test('backups restore the actual range, subcodes and overlaps without replacing existing data', () => {
  const p = emptyProject('Test');
  p.docs.push({ id: 'd', name: 'test', text: 'hello hello 🎨' });
  p.codes.push(
    { id: 'c', name: 'Word', color: '#ff0099', description: '' },
    { id: 's', name: '2', parent: 'c', description: '', color: '#121212' },
  );
  expect(addPassage(p, 'd', 'c', 6, 11)).toBe(true);
  expect(addPassage(p, 'd', 'c', 6, 11)).toBe(false);
  expect(addPassage(p, 'd', 's', 6, 14)).toBe(true);
  const restored = fromBackup(JSON.parse(JSON.stringify(p)));
  expect(restored.id).not.toBe(p.id);
  expect(restored.passages.map((h) => restored.docs[0].text.slice(h.start, h.end))).toEqual([
    'hello',
    'hello 🎨',
  ]);
  removeCode(restored, restored.codes[0].id);
  expect(restored.codes).toHaveLength(0);
  expect(restored.passages).toHaveLength(0);
  removeSource(p, 'd');
  expect(p.passages).toHaveLength(0);
});
test('bad backups are rejected', () => {
  const bad = sample();
  bad.passages[0].end = Infinity;
  expect(() => fromBackup(bad)).toThrow();
  expect(() => fromBackup({})).toThrow();
});
