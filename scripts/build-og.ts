/** The picture shown when a link to the site is shared: the opening photograph and the name. */
import sharp from 'sharp';
import { CHARACTERS, WORDMARK } from '../src/components/logo-paths';

const WIDTH = 1200;
const HEIGHT = 630;

const [, , boxWidth = 1, boxHeight = 1] = WORDMARK.viewBox.split(' ').map(Number);
const letters = 370;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
<svg x="76" y="148" width="152" height="166" viewBox="0 0 200 218">
<ellipse cx="100" cy="109" rx="95.5" ry="104.5" fill="none" stroke="#87532d" stroke-width="4.4"/>
<svg x="45" y="21" width="110" height="176" viewBox="${CHARACTERS.viewBox}"><path fill="#87532d" fill-rule="evenodd" d="${CHARACTERS.path}"/></svg>
</svg>
<svg x="78" y="376" width="${letters}" height="${(letters * boxHeight) / boxWidth}" viewBox="${WORDMARK.viewBox}">
<path fill="#211711" fill-rule="evenodd" d="${WORDMARK.path}"/></svg></svg>`;

const high = HEIGHT;
const wide = Math.round((high * 3840) / 1629);
await sharp('public/assets/photos/hero.webp')
  .resize(wide, high)
  .extract({ left: wide - WIDTH - 85, top: 0, width: WIDTH, height: HEIGHT })
  .composite([{ input: Buffer.from(logo), left: 0, top: 0 }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile('public/assets/images/og.jpg');
