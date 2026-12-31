// node prices-pdf.mjs  →  the two PDFs of the prices page, printed by Chrome from the page itself
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

const root = dirname(fileURLToPath(import.meta.url));
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
for (const [L, d] of [['ar', 'prices'], ['en', 'en/prices']]) {
  const out = join(root, 'prices', `qais-qasem-prices-${L}.pdf`);
  const r = spawnSync(chrome, ['--headless=new', '--no-pdf-header-footer', '--virtual-time-budget=4000', '--allow-file-access-from-files',
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pdf-'))}`, `--print-to-pdf=${out}`, process.argv[2] ? `${process.argv[2]}${d}/` : pathToFileURL(join(root, d, 'index.html')).href], { timeout: 40000 });
  if (r.status) throw new Error(String(r.stderr).slice(-400));
}
console.log('two PDFs in prices/');
