import {expect, test} from 'bun:test';
import {json} from '../src/data/questionnaire';
import {emotions} from '../src/data/emotions';
import {sector} from '../src/components/chart';
import {address, availableBlock, count, example, explain, firstBlank, maximum, perBlock, resolveScreen, total, totals, valid, type Answer} from '../src/scripts/model';

const empty = (): Answer[] => Array(total).fill(null);
const normalize = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

test('The original matrix maps 32 different questions to the right emotions in order', () => {
  const {rows,columns} = json.elements[0];
  expect(rows).toHaveLength(32);
  expect(total).toBe(rows.length);
  expect(new Set(rows.map(row => row.value)).size).toBe(total);
  expect(columns.map(({value})=>value)).toEqual([0,1,2,3,4]);
  for (const [i, row] of rows.entries()) {
    expect(normalize(row.value)).toBe(emotions[Math.floor(i/perBlock)].id + (i % perBlock + 1));
    expect(row.text).toMatch(/^¿.+\?$/);
  }
});

test('Zero is an answer and incomplete or corrupt sets have no result', () => {
  const a=empty();
  expect(totals(a)).toBeNull();
  expect(firstBlank(a,0)).toBe(0);
  a[0]=0;
  expect(count(a)).toBe(1);
  expect(firstBlank(a,0)).toBe(1);
  for(const v of [-1,Number.NaN,1.5,5,Infinity,null]) {
    expect(valid(v)).toBe(false);
    a.fill(0); a[5]=v;
    expect(totals(a)).toBeNull();
  }
  expect(totals(a.fill(0).slice(1))).toBeNull();
  expect(totals([...a, 1])).toBeNull();
  expect(totals(a.fill(0))).toEqual(Array(8).fill(0));
  expect(totals(a.fill(4))).toEqual(Array(8).fill(16));
});

test('Only one group of four contributes to each score, even when edited', () => {
  const a=empty().fill(0);
  for(let i=0;i<total;i++){
    a.fill(0); a[i]=3;
    expect(totals(a)).toEqual(emotions.map((_,j)=>j===Math.floor(i/perBlock)?3:0));
  }
  expect(totals(example.flatMap(value=>Array.from({length:4},(_,i)=>Math.max(0,Math.min(4,value-4*i)))))).toEqual([...example]);
});

test('In-page history only reaches completed or open steps and never encodes answers', () => {
  const a=empty();
  for(let i=0;i<total;i++){
    const step=Math.floor(i/perBlock);
    expect(availableBlock(a)).toBe(step);
    expect(resolveScreen('#bloque-8',a)).toBe(step);
    expect(resolveScreen(address(step),a)).toBe(step);
    expect(resolveScreen('#mapa',a)).toBe('home');
    expect(resolveScreen('#ejemplo',a)).toBe('example');
    a[i]=i%5;
  }
  expect(resolveScreen('#mapa',a)).toBe('result');
  expect(resolveScreen('#bloque-3',a)).toBe(2);
  for(const hash of ['#algo','#bloque-0','#bloque-9','#bloque-4?dato=2','#mapa=1'])expect(resolveScreen(hash,a)).toBe('home');
  a.fill(null);
  expect(resolveScreen('#mapa',a)).toBe('home');
  expect(resolveScreen('#bloque-8',a)).toBe(0);
});

test('Sample, ties and zero scores do not invent a single winner', () => {
  expect(explain(example).summary).toContain('seguida de confianza');
  for(const score of [0,8,16]){
    const tie=explain(Array(8).fill(score));
    expect(tie.initial).toBeNull();
    expect(tie.summary).toContain('misma puntuación');
  }
  expect(explain([8,1,1,1,8,1,1,1]).summary).toContain('Alegría e ira comparten');
  expect(explain([1,1,1,1,1,2,1,1]).initial).toBe(5);
  expect(explain([1,1,1,1,1,2,1,1]).summary).not.toContain('seguida');
});

test('Petals are finite, use a bounded linear length and disappear for zero', () => {
  expect(sector(0)).toBe('');
  expect(sector(50)).toBe(sector(maximum));
  for (let v=1; v<=maximum; v++) {
    const path=sector(v);
    expect(path).not.toMatch(/NaN|Infinity/);
    expect(Number(path.split(' A ')[1].split(' ')[0])).toBeCloseTo(31+6.8*v);
  }
});
