import { access } from 'node:fs/promises';
import { chromium, expect, type Page, test } from '@playwright/test';
import sharp from 'sharp';
import { concerns, procedures } from '../src/content/procedures';
import { reviews } from '../src/content/stories';
import { scenes, viewPose, views } from '../src/experience/figure/scenes';
import { weakType } from './contrast';

const STILLS = 'public/assets/images/stills';

/** The stage alone, small and grey, so two views can be compared as numbers. */
async function look(page: Page) {
  const { width, height } = page.viewportSize()!;
  const shot = await page.screenshot({
    clip: { x: width * 0.6, y: 0, width: width * 0.32, height: height * 0.8 },
  });
  return sharp(shot).resize(48, 72, { fit: 'fill' }).greyscale().raw().toBuffer();
}
const difference = (a: Buffer, b: Buffer) =>
  a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length;

async function openTabs(page: Page) {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-figure', 'on', { timeout: 20_000 });
  await page.evaluate(() => {
    const { top } = document.querySelector('#procedures')!.getBoundingClientRect();
    scrollTo(0, scrollY + top);
  });
  await page.waitForTimeout(2500);
}

test('every procedure has a view, and every view has both stills', async () => {
  test.skip(test.info().project.name === 'mobile', 'Same files on every device');
  for (const { slug, place } of procedures) expect(views[place], slug).toBeDefined();
  const names = [
    ...['hero', 'profile', ...concerns.map(({ id }) => id)],
    ...Object.keys(views).map((place) => `at-${place}`),
  ];
  for (const name of names) {
    await access(`${STILLS}/figure-${name}.avif`);
    await access(`${STILLS}/figure-${name}-portrait.avif`);
  }
});

test('intimate procedures keep the general view and mark nothing', () => {
  test.skip(test.info().project.name === 'mobile', 'Same views on every device');
  const intimate = [
    'breast-augmentation',
    'breast-lift',
    'butt-enhancement',
    'nipple-correction',
    'axillary-scraping',
    'circumcision',
  ];
  for (const slug of intimate) {
    const { place } = procedures.find((procedure) => procedure.slug === slug)!;
    expect(['torso', 'figure'], slug).toContain(place);
    expect(views[place].mark, slug).toBeUndefined();
    expect(views[place].pose, slug).toBeUndefined();
    // Her head is in the frame, so this is a person standing, not a part of one.
    const { targetY, distance, fov, shiftY } = viewPose(place, false);
    const half = Math.tan((fov / 2) * (Math.PI / 180)) * distance;
    expect((1.9 - targetY) / half + shiftY, slug).toBeLessThan(0.9);
  }
});

test('the tabs share one hour, so choosing one does not move the clock', () => {
  const hours = concerns.map(({ id }) => scenes[id].landscape.hour);
  expect(new Set(hours).size).toBe(1);
});

test('each tab shows its own view', async ({ page }) => {
  test.slow();
  test.skip(test.info().project.name === 'mobile', 'Measured beside the type, on wide screens');
  await openTabs(page);
  const seen: { name: string; picture: Buffer }[] = [];
  for (const { name } of concerns) {
    await page.getByRole('tab', { name }).click();
    await page.mouse.move(4, 4);
    await page.waitForTimeout(3600);
    const picture = await look(page);
    for (const other of seen) {
      expect(difference(picture, other.picture), `${name} and ${other.name}`).toBeGreaterThan(12);
    }
    seen.push({ name, picture });
  }
});

/** The share of pixels that stand out from everything around them, as a half-finished crossfade leaves behind. */
async function specks(page: Page) {
  const { width, height } = page.viewportSize()!;
  const shot = await page.screenshot({
    // Below the header, and short of the clock, so no letters are counted.
    clip: { x: width * 0.6, y: height * 0.12, width: width * 0.32, height: height * 0.7 },
  });
  const [sharpened, calm] = await Promise.all([
    sharp(shot).greyscale().raw().toBuffer(),
    sharp(shot).median(3).greyscale().raw().toBuffer(),
  ]);
  return sharpened.filter((value, i) => Math.abs(value - calm[i]!) > 24).length / sharpened.length;
}

test('she is whole wherever the visitor stops scrolling', async ({ page }) => {
  test.slow();
  test.skip(test.info().project.name === 'mobile', 'Measured beside the type, on wide screens');
  await openTabs(page);
  const clean = await specks(page);
  await page.getByRole('tab', { name: 'Body' }).click();
  for (const short of [0, 40, 160, 300, 420]) {
    await page.evaluate((by) => {
      const { top } = document.querySelector('#procedures')!.getBoundingClientRect();
      scrollTo(0, scrollY + top - by);
    }, short);
    await page.waitForTimeout(3000);
    // Lashes, seams and fingers add up to 0.0006. A crossfade on its way measures 0.003 to 0.1.
    expect(await specks(page), `${short} px before the tabs`).toBeLessThan(clean + 0.001);
  }
});

test('pointing at a procedure moves the camera, and leaving brings it back', async ({ page }) => {
  test.slow();
  test.skip(test.info().project.name === 'mobile', 'Needs a pointer');
  await openTabs(page);
  await page.mouse.move(4, 4);
  await page.waitForTimeout(800);
  const before = await look(page);
  await page.locator('#procedures').getByRole('link', { name: 'Ear Surgery' }).hover();
  await page.waitForTimeout(2600);
  const leaning = await look(page);
  expect(difference(before, leaning)).toBeGreaterThan(8);
  await page.mouse.move(4, 4);
  await page.waitForTimeout(3000);
  expect(difference(before, await look(page))).toBeLessThan(5);
});

test('the home page leaves the garden alone until its end is near', async ({ page }) => {
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-figure', 'on', { timeout: 20_000 });
  expect(await root.getAttribute('data-sand')).toBeNull();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(root).toHaveAttribute('data-sand', 'on', { timeout: 20_000 });
  await expect(root).not.toHaveAttribute('data-figure-view');
  await expect(page.locator('.figure-canvas')).toBeHidden();
  await expect(page.locator('.sand-canvas')).toBeVisible();
});

test('with reduced motion the figure stands still', async ({ browser, viewport }) => {
  const page = await browser.newPage({ viewport: viewport!, reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-figure', 'on', { timeout: 20_000 });
  await page.waitForTimeout(2500);
  const first = await look(page);
  await page.mouse.move(200, 300);
  await page.waitForTimeout(1500);
  expect(difference(first, await look(page))).toBeLessThan(0.1);
  await page.close();
});

test('without WebGL each tab still shows its own picture', async ({ baseURL, viewport }) => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-3d-apis'] });
  const page = await browser.newPage({ baseURL, viewport: viewport! });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-figure', 'off', { timeout: 20_000 });
  const still = page.locator('#procedures .figure-still img');
  for (const { id, name } of concerns) {
    await page.getByRole('tab', { name }).click();
    await expect(still).toHaveAttribute('src', new RegExp(`figure-${id}\\.avif$`));
    await expect
      .poll(() => still.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page.goto('/procedures/rhinoplasty');
  await expect(page.locator('.figure-still img')).toHaveAttribute('src', /figure-at-nose\.avif$/);
  await browser.close();
});

test('figure sections say that she is an illustration', async ({ page }) => {
  const note = page.getByText('The figure is an illustration, not a patient.');
  await page.goto('/');
  await expect(note).toBeVisible();
  await page.goto('/procedures/breast-lift');
  await expect(note).toBeVisible();
});

const SIZES = [
  [2400, 1200],
  [1440, 900],
  [1280, 640],
  [1024, 768],
  [1024, 1366],
  [820, 1180],
  [844, 390],
  [390, 844],
] as const;

/** Reads all five tabs and a page of each kind, and lists the type that is hard to read. */
async function hardToRead(page: Page, stage: 'on' | 'off') {
  const found: string[] = [];
  const type = page.locator('.figure-type').last();
  const drawn = () => expect(page.locator('html')).toHaveAttribute('data-figure', stage, { timeout: 20_000 });
  const inspect = async (name: string, settle: number) => {
    // Brings the type to the middle of the window when it does not fit.
    await type.evaluate((node) => {
      const { top, bottom, height } = node.getBoundingClientRect();
      if (top >= 0 && bottom <= innerHeight) return;
      scrollTo(0, scrollY + top + Math.min(height, innerHeight) / 2 - innerHeight / 2);
    });
    await page.waitForTimeout(stage === 'on' ? settle : 800);
    const { weak, measured } = await weakType(page, type);
    expect(measured, name).toBeGreaterThan(1);
    found.push(...weak.map((line) => `${name}: ${line}`));
  };
  await page.goto('/');
  await drawn();
  await page.evaluate(() =>
    scrollTo(0, scrollY + document.querySelector('#procedures')!.getBoundingClientRect().top),
  );
  for (const { name } of concerns) {
    await page.getByRole('tab', { name }).click();
    await page.mouse.move(2, 2);
    await inspect(name, 3600);
  }
  const pages = ['rhinoplasty', 'ear-surgery', 'liposuction', 'profhilo', 'hair-transplant', 'iv-therapy'];
  for (const slug of pages) {
    await page.goto(`/procedures/${slug}`);
    await drawn();
    await inspect(slug, 3000);
  }
  return found;
}

for (const [width, height] of SIZES) {
  test(`type stays readable beside the figure at ${width} by ${height}`, async ({ browser }) => {
    test.slow();
    test.skip(test.info().project.name === 'mobile', 'Sets its own window size');
    const page = await browser.newPage({ viewport: { width, height } });
    expect(await hardToRead(page, 'on')).toEqual([]);
    await page.close();
  });
  test(`type stays readable over the stills at ${width} by ${height}`, async ({ baseURL }) => {
    test.slow();
    test.skip(test.info().project.name === 'mobile', 'Sets its own window size');
    const browser = await chromium.launch({
      channel: 'chrome',
      args: ['--disable-gpu', '--disable-3d-apis'],
    });
    const page = await browser.newPage({ baseURL, viewport: { width, height } });
    expect(await hardToRead(page, 'off')).toEqual([]);
    await browser.close();
  });
}

test('each review stands on its own, under its treatment', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('figure', { has: page.locator('blockquote') });
  await expect(cards).toHaveCount(reviews.length);
  for (const [i, { quote, procedure }] of reviews.entries()) {
    await expect(cards.nth(i).locator('figcaption')).toHaveText(procedure);
    await expect(cards.nth(i).locator('blockquote')).toHaveText(`“${quote}”`);
  }
});
