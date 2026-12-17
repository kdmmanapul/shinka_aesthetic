import { expect, test } from '@playwright/test';
import { VIEW } from '../src/content/pictures';
import { getProcedure, PORTRAIT_NOTE } from '../src/content/procedures';

test.describe('the mirror', () => {
  for (const [slug, picture] of [
    ['rhinoplasty', 'profile'],
    ['lip-reduction', 'front'],
    ['liposuction', 'body'],
    ['hair-transplant', 'hair'],
    ['iv-therapy', 'wellness'],
  ] as const) {
    test(`shows the ${picture} picture on ${slug}`, async ({ page }) => {
      await page.goto(`/procedures/${slug}`);
      const inside = page.locator('.glass-picture');
      await expect(inside).toHaveCount(1);
      await expect(inside).toHaveAttribute('src', new RegExp(`/${picture}-\\d+\\.webp`));
      await inside.evaluate((img: HTMLImageElement) => img.decode());
    });
  }

  test('comes no closer on intimate procedures', () => {
    for (const slug of ['breast-augmentation', 'breast-lift', 'nipple-correction', 'butt-enhancement'])
      expect(VIEW[getProcedure(slug)!.place], slug).toMatchObject({ picture: 'body', zoom: 1 });
    expect(VIEW[getProcedure('circumcision')!.place]).toMatchObject({ picture: 'profile', zoom: 1 });
  });

  test('opens into the whole room, and without motion the room is simply there', async ({
    browser,
    baseURL,
    viewport,
  }) => {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      const page = await browser.newPage({ baseURL, viewport: viewport!, reducedMotion });
      await page.goto('/');
      await page.waitForTimeout(reducedMotion === 'reduce' ? 0 : 2600);
      // The far corner of the photograph can be reached, so nothing of it is clipped any more.
      const open = await page.locator('.hero .sheet').evaluate((sheet) => {
        const right = Math.min(innerWidth, sheet.getBoundingClientRect().right) - 4;
        const { top } = sheet.parentElement!.getBoundingClientRect();
        return !!document.elementFromPoint(right, top + 4)?.closest('.sheet');
      });
      expect(open, reducedMotion).toBe(true);
      await page.close();
    }
  });

  test('the missing-page picture inside every page does not load', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(decodeURIComponent(request.url())));
    await page.goto('/procedures/rhinoplasty');
    await page.waitForLoadState('networkidle');
    expect(requests.filter((url) => url.includes('mirror-empty'))).toEqual([]);
  });
});

test('"Scroll down" leads to what the clinic stands for', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile', 'On phones the next words already show');
  await page.goto('/');
  await page.getByRole('link', { name: 'Scroll down' }).click();
  await expect(page.getByText('We don’t change who you are.')).toBeInViewport();
});

test.describe('simple means simple', () => {
  for (const path of ['/', '/services', '/procedures/liposuction']) {
    test(`${path} has no canvas, no video and no animation library`, async ({ page }) => {
      const requests: string[] = [];
      page.on('request', (request) => requests.push(request.url()));
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(await page.locator('canvas, video').count()).toBe(0);
      expect(requests.filter((url) => /three|\.glb|\.mp4|gsap|lenis/i.test(url))).toEqual([]);
    });
  }
});

test.describe('honesty', () => {
  for (const path of ['/', '/procedures/liposuction']) {
    test(`${path} says once, in the footer, that the portraits are illustrations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('footer').getByText(PORTRAIT_NOTE)).toBeVisible();
      await expect(page.getByText(PORTRAIT_NOTE)).toHaveCount(1);
    });
  }

  test('patient photographs are shown whole and as published', async ({ page }) => {
    await page.goto('/');
    const photographs = page.locator('#results img');
    await expect(photographs).toHaveCount(3);
    for (const photograph of await photographs.all()) {
      await photograph.scrollIntoViewIfNeeded();
      const shown = await photograph.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        const altered = [img, img.parentElement!].some((node) => {
          const css = getComputedStyle(node);
          return [css.filter, css.clipPath, css.transform, css.maskImage, css.animationName].some(
            (value) => value !== 'none',
          );
        });
        const box = img.getBoundingClientRect();
        return { altered, stretch: box.width / box.height / (img.naturalWidth / img.naturalHeight) };
      });
      expect(shown.altered).toBe(false);
      expect(shown.stretch).toBeCloseTo(1, 1);
    }
  });
});
