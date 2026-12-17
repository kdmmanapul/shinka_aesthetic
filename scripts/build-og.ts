/** The picture shown when a link to the site is shared: five people, cut where the opening is cut. */
import sharp from 'sharp';
import { WORDMARK } from '../src/components/logo-paths';

const WIDTH = 1200;
const HEIGHT = 630;
const PEOPLE = [
  { name: 'elder', paper: '#ddaea1' },
  { name: 'lead', paper: '#b3c3b5' },
  { name: 'curls', paper: '#bdb2cb' },
  { name: 'man', paper: '#d9b874' },
  { name: 'glasses', paper: '#a8bccd' },
] as const;
/** Between the features of a face, as fractions of the height of a picture. */
const CUTS = [0, 0.272, 0.412, 0.492, 0.668, 1];

const high = Math.round(HEIGHT * 1.2);
const wide = Math.round((high * 3312) / 2480);
const top = -24;
const left = Math.round(WIDTH * 0.7 - wide / 2);

const bands = await Promise.all(
  PEOPLE.map(async ({ name, paper }, index) => {
    const from = Math.max(0, Math.round(CUTS[index]! * high + top));
    const to = index === PEOPLE.length - 1 ? HEIGHT : Math.round(CUTS[index + 1]! * high + top);
    const person = await sharp(`public/assets/portraits/${name}-2200.avif`)
      .resize(wide, high)
      .extract({ left: 0, top: from - top, width: Math.min(wide, WIDTH - left), height: to - from })
      .png()
      .toBuffer();
    const band = await sharp({ create: { width: WIDTH, height: to - from, channels: 3, background: paper } })
      .composite([{ input: person, left, top: 0 }])
      .png()
      .toBuffer();
    return { input: band, left: 0, top: from };
  }),
);

const [, , boxWidth = 1, boxHeight = 1] = WORDMARK.viewBox.split(' ').map(Number);
const letters = 400;
const type = `<svg xmlns="http://www.w3.org/2000/svg" width="${letters}" height="${Math.round((letters * boxHeight) / boxWidth)}" viewBox="${WORDMARK.viewBox}">
<path fill="#1b1c1a" fill-rule="evenodd" d="${WORDMARK.path}"/></svg>`;

await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#f1ede4' } })
  .composite([...bands, { input: Buffer.from(type), left: 64, top: 290 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/assets/images/og.jpg');
