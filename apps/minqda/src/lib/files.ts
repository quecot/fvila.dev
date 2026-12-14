import { type Project, type Source } from './model';

export async function readDocument(file: File): Promise<string> {
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import('pdfjs-dist');
    pdf.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    const task = pdf.getDocument({ data: await file.arrayBuffer(), useSystemFonts: true });
    try {
      const doc = await task.promise;
      const pages: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const { items } = await page.getTextContent();
        pages.push(items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join(''));
        page.cleanup();
      }
      return pages.join('\n\n').trim();
    } finally {
      await task.destroy();
    }
  }
  if (/\.docx$/i.test(file.name)) {
    const { unzipSync, strFromU8 } = await import('fflate');
    const filename = 'word/document.xml';
    const xml = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (entry) => entry.name === filename && entry.originalSize < 32_000_000,
    })[filename];
    if (!xml) throw new Error('Cannot read this Word document.');
    const doc = new DOMParser().parseFromString(strFromU8(xml), 'application/xml');
    return Array.from(doc.getElementsByTagNameNS('*', 'p'), (p) =>
      Array.from(p.getElementsByTagNameNS('*', 't'), (t) => t.textContent).join(''),
    )
      .join('\n\n')
      .trim();
  }
  if (!/\.(txt|md)$/i.test(file.name)) throw new Error('Please choose a TXT, MD, PDF or DOCX file.');
  return (await file.text()).replace(/\r\n?/g, '\n').trim();
}

export const quote = (doc: Source, p: { start: number; end: number }) => doc.text.slice(p.start, p.end);

export async function workbook(project: Project) {
  const { default: ExcelJS } = await import('exceljs');
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('Crosstable');
  const passages = book.addWorksheet('Coded passages');
  const { codes } = project;
  const labels = codes.map(
    (c) => (c.parent ? codes.find((k) => k.id === c.parent)?.name + ' / ' : '') + c.name,
  );
  const documents = codes.map(
    (c) => new Set(project.passages.filter((p) => p.code === c.id).map((p) => p.doc)),
  );
  sheet.addRow(['Shared documents', ...labels]);
  labels.forEach((name, i) =>
    sheet.addRow([name, ...documents.map((set) => [...set].filter((doc) => documents[i].has(doc)).length)]),
  );
  sheet.columns.forEach((c) => (c.width = 25));
  passages.addRow(['Document', 'Code', 'Passage']);
  for (const doc of project.docs) {
    for (const mark of project.passages.filter((p) => p.doc === doc.id).sort((a, b) => a.start - b.start)) {
      passages.addRow([doc.name, labels[codes.findIndex((c) => c.id === mark.code)], quote(doc, mark)]);
    }
  }
  passages.columns.forEach((col, i) => {
    col.width = i === 2 ? 85 : 30;
    col.alignment = { wrapText: true };
  });
  for (const s of [sheet, passages]) s.getRow(1).font = { bold: true };
  return new Blob([await book.xlsx.writeBuffer()], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export function download(name: string, file: Blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}
