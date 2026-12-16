/**
 * Photographs the live scenes for visitors without WebGL2, for the first paint,
 * and for the share image. Run `pnpm dev` first, then `pnpm assets:stills`.
 * Pass `garden`, `figure` or `share` to shoot only that group.
 * Uses the installed Chrome so the scenes render on the real GPU.
 */
import { mkdir } from 'node:fs/promises';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';
import { type Place } from '../src/content/procedures';
import {
  type SceneName as FigureScene,
  type scenes,
  type viewPose,
  views,
} from '../src/experience/figure/scenes';
import { type SceneName } from '../src/experience/sand/scenes';

const BASE = process.env.SITE ?? 'http://localhost:3000';
const OUT = 'public/assets/images/stills';
const only = process.argv[2];

const GARDEN: { file: string; scene: SceneName; drawn?: number }[] = [
  { file: 'hero-unraked', scene: 'hero', drawn: 0 },
  { file: 'hero', scene: 'hero' },
  { file: 'garden', scene: 'garden' },
  { file: 'waves', scene: 'waves' },
  { file: 'dusk', scene: 'dusk' },
];
const FIGURE: FigureScene[] = ['hero', 'profile', 'face', 'body', 'skin', 'hair', 'wellness'];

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

interface Studio {
  figure: { detach(): void };
  figureRenderer: {
    complete: boolean;
    resize(width: number, height: number): void;
    render(state: object, sway: number): void;
  };
  figureScenes: { scenes: typeof scenes; views: typeof views; viewPose: typeof viewPose };
}

async function poseGarden(page: Page, scene: SceneName, drawn = 1) {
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

async function poseFigure(page: Page, what: { scene: FigureScene } | { place: Place }) {
  await page.evaluate((what) => {
    const { figure, figureRenderer, figureScenes } = window as unknown as Studio;
    figure.detach();
    const portrait = innerWidth / innerHeight < 0.86;
    const pose =
      'place' in what
        ? figureScenes.viewPose(what.place, portrait)
        : figureScenes.scenes[what.scene][portrait ? 'portrait' : 'landscape'];
    const [markX, markY, markZ, markRadius] = ('place' in what && figureScenes.views[what.place].mark) || [];
    figureRenderer.resize(innerWidth * devicePixelRatio, innerHeight * devicePixelRatio);
    figureRenderer.render(
      {
        ...pose,
        markX: markX ?? 0,
        markY: markY ?? 0,
        markZ: markZ ?? 0,
        markRadius: markRadius ?? 0,
        markStrength: markRadius ? 1 : 0,
      },
      0,
    );
  }, what);
  await page.waitForTimeout(250);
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

const open = async (stage: 'sand' | 'figure', width: number, height: number) => {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await page.goto(BASE + (stage === 'sand' ? '/about-us' : '/'));
  await page.waitForSelector(`html[data-${stage}="on"]`, { timeout: 60_000 });
  if (stage === 'figure') {
    await page.waitForFunction(() => (window as unknown as Studio).figureRenderer.complete);
  }
  await page.addStyleTag({
    // The sections stay in place, because a stage only draws while one of its own is on screen.
    content:
      'main, header, nextjs-portal { opacity: 0 !important } .clearing { display: none !important } .sand-canvas, .figure-canvas { transition: none !important }',
  });
  return page;
};

async function shoot(page: Page, file: string, width: number, quality: number) {
  const { size } = await sharp(await page.screenshot())
    .resize({ width })
    .avif({ quality, effort: 7 })
    .toFile(`${OUT}/${file}.avif`);
  console.log(`${file}.avif ${Math.round(size / 1024)} KB`);
}

for (const { suffix, width, height } of FRAMES) {
  if (!only || only === 'garden') {
    const page = await open('sand', width, height);
    for (const { file, scene, drawn } of GARDEN) {
      await poseGarden(page, scene, drawn);
      await shoot(page, `${file}${suffix}`, width, 46);
    }
    await page.close();
  }
  if (!only || only === 'figure') {
    const page = await open('figure', width, height);
    for (const scene of FIGURE) {
      await poseFigure(page, { scene });
      await shoot(page, `figure-${scene}${suffix}`, Math.round(width * 1.25), 64);
    }
    for (const place of Object.keys(views) as Place[]) {
      await poseFigure(page, { place });
      await shoot(page, `figure-at-${place}${suffix}`, Math.round(width * 1.25), 62);
    }
    await page.close();
  }
}

if (!only || only === 'share') {
  const share = await open('figure', 1200, 630);
  await poseFigure(share, { scene: 'hero' });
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
}
await browser.close();
