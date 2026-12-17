/**
 * Downloads the two typefaces from the Google Fonts repository (SIL OFL) and
 * subsets them to Latin. Both are by Yoshimichi Ohira and belong together: Zen Old
 * Mincho, a Japanese book face, sets the headings, and Zen Kaku Gothic New the rest.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import subsetFont from 'subset-font';

const OUT = path.resolve('public/assets/fonts');
const BASE = 'https://raw.githubusercontent.com/google/fonts/main/ofl';

const FONTS = [
  { url: `${BASE}/zenoldmincho/ZenOldMincho-Regular.ttf`, out: 'zen-old-mincho-400.woff2' },
  { url: `${BASE}/zenkakugothicnew/ZenKakuGothicNew-Regular.ttf`, out: 'zen-kaku-gothic-400.woff2' },
  { url: `${BASE}/zenkakugothicnew/ZenKakuGothicNew-Medium.ttf`, out: 'zen-kaku-gothic-500.woff2' },
];

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('');

const GLYPHS = [range(0x20, 0x7e), range(0xa0, 0xff), '–—‘’“”•…₱×−'].join('');

await mkdir(OUT, { recursive: true });
for (const { url, out } of FONTS) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  const subset = await subsetFont(source, GLYPHS, { targetFormat: 'woff2' });
  await writeFile(path.join(OUT, out), subset);
  console.log(`${out}  ${(source.length / 1024).toFixed(0)} KB -> ${(subset.length / 1024).toFixed(0)} KB`);
}
