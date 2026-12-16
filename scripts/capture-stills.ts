/**
 * Photographs the live garden for visitors without WebGL2, for the first paint,
 * and for the share image. Run `pnpm dev` first, then `pnpm assets:stills`.
 * Uses the installed Chrome so the scenes render on the real GPU.
 */
import { mkdir } from 'node:fs/promises';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';
import { type SceneName } from '../src/experience/sand/scenes';

const BASE = process.env.SITE ?? 'http://localhost:3000';
const OUT = 'public/assets/images/stills';

const STILLS: { file: string; scene: SceneName; drawn?: number }[] = [
  { file: 'hero-unraked', scene: 'hero', drawn: 0 },
  { file: 'hero', scene: 'hero' },
  { file: 'garden', scene: 'garden' },
  { file: 'face', scene: 'present' },
  { file: 'concerns', scene: 'concerns' },
  { file: 'waves', scene: 'waves' },
  { file: 'dusk', scene: 'dusk' },
];

/** The live scene scales with the window's height, so each still is as wide as the widest window it serves. */
const FRAMES = [
  { suffix: '', width: 1920, height: 800 },
  { suffix: '-portrait', width: 850, height: 1000 },
];

interface Garden {
  hold(scene: SceneName): void;
  invalidate(): void;
  state: { drawn: number };
}

async function pose(page: Page, scene: SceneName, drawn = 1) {
  await page.evaluate(
    ({ scene, drawn }) => {
      const { sand } = window as unknown as { sand: Garden };
      sand.hold(scene);
      sand.state.drawn = drawn;
      sand.invalidate();
    },
    { scene, drawn },
  );
  await page.waitForTimeout(600);
}

const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
  ],
});
await mkdir(OUT, { recursive: true });

const open = async (width: number, height: number) => {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await page.goto(BASE);
  await page.waitForSelector('html[data-sand="on"]', { timeout: 60_000 });
  await page.addStyleTag({
    // The sections stay in place, because the garden only draws while one is on screen.
    content:
      'main, header, nextjs-portal { opacity: 0 !important } .clearing { display: none !important } .sand-canvas { transition: none !important }',
  });
  return page;
};

for (const { suffix, width, height } of FRAMES) {
  const page = await open(width, height);
  for (const { file, scene, drawn } of STILLS) {
    await pose(page, scene, drawn);
    const shot = await page.screenshot();
    const { size } = await sharp(shot)
      .resize({ width })
      .avif({ quality: 46, effort: 7 })
      .toFile(`${OUT}/${file}${suffix}.avif`);
    console.log(`${file}${suffix}.avif ${Math.round(size / 1024)} KB`);
  }
  await page.close();
}

const share = await open(1200, 630);
await pose(share, 'hero');
await share.evaluate(() => {
  const logo = document.querySelector('.site-header > a')?.cloneNode(true) as HTMLElement;
  const card = document.createElement('div');
  card.className = 'share';
  card.style.cssText =
    'position:fixed;inset:0;padding:56px;display:flex;flex-direction:column;justify-content:space-between';
  logo.className = 'flex items-center gap-4 header-mark';
  const line = document.createElement('p');
  line.className = 'font-mincho';
  line.style.cssText = 'font-size:76px;line-height:1;letter-spacing:-.03em';
  line.innerHTML = 'We don’t change<br>who you are.';
  card.append(logo, line);
  document.body.append(card);
});
await share.waitForTimeout(400);
await sharp(await share.screenshot())
  .resize(1200, 630)
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile('public/assets/images/og.jpg');
await browser.close();
