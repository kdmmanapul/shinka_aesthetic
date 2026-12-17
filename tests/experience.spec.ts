import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { weakType } from './contrast';

const PAGES = {
  home: '/',
  services: '/services',
  about: '/about-us',
  consultation: '/consultation',
  procedure: '/procedures/liposuction',
};

/** Fonts and the pictures that are on their way must have arrived before anything is inspected. */
async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
}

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

/** Type that sits over a picture or a flat colour, which axe cannot judge from the DOM. */
const OVER_PICTURES = '.opening-copy, .concern-copy, .flip-stage, .lineup-words';

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    await walk(page);
    const rules = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .disableRules('color-contrast')
      .analyze();
    // Over pictures axe sees only the background colour behind the words, not the pixels.
    // The next test measures those from a screenshot; everything else is checked here.
    const contrast = await new AxeBuilder({ page })
      .withRules('color-contrast')
      .exclude(OVER_PICTURES)
      .analyze();
    const found = [...rules.violations, ...contrast.violations];
    expect(
      found.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`),
    ).toEqual([]);
  });
}

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} keeps type over the pictures readable`, async ({ page }) => {
    test.slow();
    await page.goto(path);
    await settle(page);
    // The headline sheets come to rest after their first animation.
    await page.waitForTimeout(3500);
    const weak: string[] = [];
    let measured = 0;
    for (const area of await page.locator(OVER_PICTURES).all()) {
      await area.evaluate((node) => {
        const { top, bottom, height } = node.getBoundingClientRect();
        if (top >= 0 && bottom <= innerHeight) return;
        scrollTo(0, scrollY + top + Math.min(height, innerHeight) / 2 - innerHeight / 2);
      });
      await page.waitForTimeout(2000);
      const found = await weakType(page, area);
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

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} keeps its layout with reduced motion`, async ({ browser, baseURL, viewport }) => {
    const page = await browser.newPage({ baseURL, viewport: viewport!, reducedMotion: 'reduce' });
    await page.goto(path);
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      // Reads the real clock.
      mask: [page.getByText(/^(Open|Closed) now/)],
    });
    await page.close();
  });
}
