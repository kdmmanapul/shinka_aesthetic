/**
 * Downloads the two typefaces from the Google Fonts repository (SIL OFL) and
 * subsets them to Latin. Marcellus sets display type: its flared capitals share
 * their skeleton with the SHINKA wordmark. Ysabeau Office sets everything else,
 * as one variable file limited to the weights the site uses.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import subsetFont from 'subset-font';

const OUT = path.resolve('public/assets/fonts');
const BASE = 'https://raw.githubusercontent.com/google/fonts/main/ofl';

const FONTS = [
  { url: `${BASE}/marcellus/Marcellus-Regular.ttf`, out: 'marcellus-400.woff2' },
  {
    url: `${BASE}/ysabeauoffice/YsabeauOffice%5Bwght%5D.ttf`,
    out: 'ysabeau-office.woff2',
    variationAxes: { wght: { min: 400, max: 650 } },
  },
];

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('');

const GLYPHS = [range(0x20, 0x7e), range(0xa0, 0xff), '–—‘’“”•…₱×−'].join('');

await mkdir(OUT, { recursive: true });
for (const { url, out, variationAxes } of FONTS) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  const subset = await subsetFont(source, GLYPHS, { targetFormat: 'woff2', variationAxes });
  await writeFile(path.join(OUT, out), subset);
  console.log(`${out}  ${(source.length / 1024).toFixed(0)} KB -> ${(subset.length / 1024).toFixed(0)} KB`);
}
