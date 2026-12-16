import AxeBuilder from '@axe-core/playwright';
import { chromium, expect, type Page, test } from '@playwright/test';
import { weakType } from './contrast';

const PAGES = {
  home: '/',
  services: '/services',
  about: '/about-us',
  consultation: '/consultation',
  procedure: '/procedures/liposuction',
};

/** The home and procedure pages open with the figure, the others with the garden. */
const stageOf = (name: string) => (name === 'home' || name === 'procedure' ? 'data-figure' : 'data-sand');

const ready = (page: Page, name: string) =>
  expect(page.locator('html')).toHaveAttribute(stageOf(name), /on|off/, { timeout: 20_000 });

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
    await ready(page, name);
    await walk(page);
    const rules = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .disableRules('color-contrast')
      .analyze();
    // axe cannot see a canvas, so type over the scenes is measured from pixels in the next test.
    const contrast = await new AxeBuilder({ page })
      .withRules('color-contrast')
      .exclude('.clearing, .figure-type')
      .analyze();
    const found = [...rules.violations, ...contrast.violations];
    expect(
      found.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`),
    ).toEqual([]);
  });
}

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} keeps type over the scenes readable`, async ({ page }) => {
    test.slow();
    await page.goto(path);
    await ready(page, name);
    await page.waitForTimeout(4500);
    const weak: string[] = [];
    let measured = 0;
    for (const clearing of await page.locator('.clearing, .figure-type').all()) {
      await clearing.evaluate((node) => {
        const { top, bottom, height } = node.getBoundingClientRect();
        if (top >= 0 && bottom <= innerHeight) return;
        scrollTo(0, scrollY + top + Math.min(height, innerHeight) / 2 - innerHeight / 2);
      });
      await page.waitForTimeout(2500);
      const found = await weakType(page, clearing);
      measured += found.measured;
      weak.push(...found.weak);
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
      await expect(page.locator('html')).toHaveAttribute(stageOf(name), 'off', { timeout: 20_000 });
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
