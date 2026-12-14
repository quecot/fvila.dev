import { expect, test } from 'bun:test';
import { sample } from '../src/lib/model';
import { readDocument, workbook } from '../src/lib/files';
import ExcelJS from 'exceljs';

test('a local spreadsheet opens with the shared-document matrix and all the original passages', async () => {
  const project = sample();
  const book = new ExcelJS.Workbook();
  const blob = await workbook(project);
  await book.xlsx.load(await blob.arrayBuffer());
  expect(book.worksheets[0].rowCount).toBe(6);
  expect(book.worksheets[0].getCell('B2').value).toBe(3);
  expect(book.worksheets[1].rowCount).toBe(13);
  expect(book.worksheets[1].getCell('C2').value).toBe('I arrived at work feeling awake');
});
test('plain text stays local and keeps unicode', async () => {
  expect(await readDocument(new File(['hola\r\n自転車。'], 'note.txt'))).toBe('hola\n自転車。');
});
