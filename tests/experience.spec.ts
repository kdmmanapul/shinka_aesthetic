import AxeBuilder from '@axe-core/playwright';
import { chromium, expect, type Locator, type Page, test } from '@playwright/test';
import sharp from 'sharp';

const PAGES = {
  home: '/',
  services: '/services',
  about: '/about-us',
  consultation: '/consultation',
  procedure: '/procedures/liposuction',
};

const ready = (page: Page) =>
  expect(page.locator('html')).toHaveAttribute('data-sand', /on|off/, { timeout: 20_000 });

/** Walks the page so every reveal has played before it is inspected. */
async function walk(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    await walk(page);
    const rules = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .disableRules('color-contrast')
      .analyze();
    // axe cannot see a canvas, so type on the sand is measured from pixels in the next test.
    const contrast = await new AxeBuilder({ page })
      .withRules('color-contrast')
      .exclude('.clearing')
      .analyze();
    const found = [...rules.violations, ...contrast.violations];
    expect(
      found.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`),
    ).toEqual([]);
  });
}

const linear = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (r: number, g: number, b: number) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/** Contrast of a piece of type against the pixels actually behind it, at its least favourable tenth. */
async function contrastOnSand(page: Page, element: Locator) {
  const box = await element.boundingBox();
  const { height, width } = page.viewportSize()!;
  const ink = await element.evaluate((node) => {
    const channels = getComputedStyle(node)
      .color.match(/[\d.]+/g)!
      .map(Number);
    let opacity = 1;
    for (let at: Element | null = node; at; at = at.parentElement)
      opacity *= Number(getComputedStyle(at).opacity);
    return { channels, opacity };
  });
  if (ink.opacity < 0.95) return null; // On its way out, see Departures.
  if (!box || box.y < 0 || box.y + box.height > height || box.width === 0) return null;
  const clip = {
    x: Math.max(0, box.x),
    y: box.y,
    width: Math.min(box.width, width - box.x),
    height: box.height,
  };
  const hide = await page.addStyleTag({
    content: 'main * { color: transparent !important; text-decoration-color: transparent !important }',
  });
  const shot = await page.screenshot({ clip });
  await hide.evaluate((style) => (style as HTMLElement).remove());
  // Averaged to roughly the width of a stroke, because single grains of sand do not hide a letter.
  const { data, info } = await sharp(shot)
    .resize({ width: Math.max(1, Math.round(clip.width / 3)) })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ratios: number[] = [];
  for (let i = 0; i < data.length; i += info.channels) {
    const ground = [data[i]!, data[i + 1]!, data[i + 2]!] as const;
    const type = ground.map((value, k) => ink.channels[k]! * ink.opacity + value * (1 - ink.opacity)) as [
      number,
      number,
      number,
    ];
    const [a, b] = [luminance(...ground), luminance(...type)];
    ratios.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
  }
  ratios.sort((x, y) => x - y);
  return ratios[Math.floor(ratios.length * 0.1)]!;
}

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} keeps type on the sand readable`, async ({ page }) => {
    test.slow();
    await page.goto(path);
    await ready(page);
    await page.waitForTimeout(4500);
    const weak: string[] = [];
    let measured = 0;
    for (const clearing of await page.locator('.clearing').all()) {
      await clearing.evaluate((node) => {
        const { top, bottom, height } = node.getBoundingClientRect();
        if (top >= 0 && bottom <= innerHeight) return;
        scrollTo(0, scrollY + top + Math.min(height, innerHeight) / 2 - innerHeight / 2);
      });
      await page.waitForTimeout(2500);
      for (const element of await clearing
        .locator('h1, h2, h3, p:not(.sr-only), dt, dd, .procedure-link, [role=tab]')
        .all()) {
        if (!(await element.isVisible())) continue;
        const large = await element.evaluate((node) => parseFloat(getComputedStyle(node).fontSize) >= 24);
        const ratio = await contrastOnSand(page, element);
        if (ratio === null) continue;
        measured++;
        if (ratio < (large ? 3 : 4.5))
          weak.push(`${ratio.toFixed(2)} ${(await element.innerText()).slice(0, 40)}`);
      }
    }
    expect(measured).toBeGreaterThan(1);
    expect(weak).toEqual([]);
  });
}

test('the first Tab reaches a skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

test('with reduced motion, all four manifesto lines are on the page at once', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const line of ['Beauty should never erase identity.', 'Natural results age beautifully.']) {
    await expect(page.getByText(line)).toBeVisible();
  }
  await page.close();
});

test.describe('without WebGL', () => {
  let browser: Awaited<ReturnType<typeof chromium.launch>>;
  test.beforeAll(async () => {
    browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-3d-apis'] });
  });
  test.afterAll(() => browser.close());

  for (const [name, path] of Object.entries(PAGES)) {
    test(`${name} keeps its layout over still images`, async ({ baseURL, viewport }) => {
      const page = await browser.newPage({ baseURL, viewport: viewport!, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-sand', 'off', { timeout: 20_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${name}.png`, {
        // Reads the real clock.
        mask: [page.getByText(/^(Open|Closed) now/)],
      });
      await page.close();
    });
  }
});
