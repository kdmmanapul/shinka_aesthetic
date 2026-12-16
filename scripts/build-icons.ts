/** Draws the browser and home-screen icons from the traced mark. */
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { CHARACTERS } from '../src/components/logo-paths';

const mark = (ink: string, stroke: number) => `
  <ellipse cx="100" cy="109" rx="${97.5 - stroke / 2}" ry="${106.5 - stroke / 2}" fill="none" stroke="${ink}" stroke-width="${stroke}"/>
  <svg x="45" y="21" width="110" height="176" viewBox="${CHARACTERS.viewBox}"><path fill="${ink}" fill-rule="evenodd" d="${CHARACTERS.path}"/></svg>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 0 218 218">
<style>.ink{color:#7a531b}@media (prefers-color-scheme:dark){.ink{color:#d9b27a}}</style>
<g class="ink">${mark('currentColor', 9)}</g></svg>\n`;
await writeFile('src/app/icon.svg', icon);

const touch = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="-60 -51 320 320">
<rect x="-60" y="-51" width="320" height="320" fill="#eae8e3"/>${mark('#7a531b', 6)}</svg>`;
await sharp(Buffer.from(touch)).png({ compressionLevel: 9 }).toFile('src/app/apple-icon.png');
