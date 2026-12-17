import { expect, type Page, test } from '@playwright/test';
import { manifesto } from '../src/content/philosophy';
import { SPOT } from '../src/content/portraits';
import { PORTRAIT_NOTE } from '../src/content/procedures';

const concerns = [
  ['Face', 'profile'],
  ['Body', 'body'],
  ['Skin', 'skin'],
  ['Hair', 'hair'],
  ['Wellness', 'wellness'],
] as const;

/** Opens the concern tab whose list holds the procedure, and returns its link. */
async function linkTo(page: Page, slug: string) {
  const link = page.locator(`section.concerns a[href="/procedures/${slug}"]`);
  for (const [name] of concerns) {
    await page.getByRole('tab', { name }).click();
    if (await link.isVisible()) return link;
  }
  throw new Error(`${slug} is in no tab`);
}

test.describe('concern pictures', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('section.concerns').scrollIntoViewIfNeeded();
  });

  for (const [name, picture] of concerns) {
    test(`the ${name} tab shows the ${picture} picture`, async ({ page }) => {
      await page.getByRole('tab', { name }).click();
      await expect(page.locator('section.concerns')).toHaveAttribute('data-picture', picture);
    });
  }

  test('pointing at a procedure brings its place closer, and leaving lets go', async ({ page }) => {
    const section = page.locator('section.concerns');
    await page.getByRole('tab', { name: 'Face' }).click();
    const link = page.getByRole('tabpanel', { name: 'Face' }).getByRole('link', { name: /^Rhinoplasty/ });
    await expect(section).not.toHaveAttribute('data-place', /.+/);
    await link.hover();
    await expect(section).toHaveAttribute('data-place', 'nose');
    await expect(section.locator('[data-state=shown] .concern-picture').first()).toHaveCSS(
      'transform',
      /matrix/,
    );
    await page.mouse.move(0, 0);
    await expect(section).not.toHaveAttribute('data-place', /.+/);
  });

  test('focusing a procedure brings its place closer, and leaving lets go', async ({ page }) => {
    const section = page.locator('section.concerns');
    await page.getByRole('tab', { name: 'Face' }).click();
    const link = page.getByRole('tabpanel', { name: 'Face' }).getByRole('link', { name: /^Rhinoplasty/ });
    // A pointer left over a link would point at it when the page scrolls.
    await page.mouse.move(0, 0);
    await link.focus();
    await expect(section).toHaveAttribute('data-place', 'nose');
    await link.blur();
    await expect(section).not.toHaveAttribute('data-place', /.+/);
  });

  for (const slug of ['breast-augmentation', 'nipple-correction', 'butt-enhancement', 'circumcision']) {
    test(`${slug} shows no close-up`, async ({ page }) => {
      const link = await linkTo(page, slug);
      await page.mouse.move(0, 0);
      await link.focus();
      const section = page.locator('section.concerns');
      await expect(section).toHaveAttribute('data-place', /.+/);
      expect(Object.keys(SPOT)).not.toContain(await section.getAttribute('data-place'));
      const transforms = await page
        .locator('section.concerns .concern-picture')
        .evaluateAll((all) => all.map((img) => getComputedStyle(img).transform));
      expect(transforms.length).toBeGreaterThan(0);
      expect(new Set(transforms)).toEqual(new Set(['none']));
    });
  }
});

test.describe('page change', () => {
  const countTransitions = (page: Page) =>
    page.evaluate(() => (window as unknown as { transitions: number }).transitions);

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { transitions: number };
      w.transitions = 0;
      const start = Document.prototype.startViewTransition;
      if (!start) return;
      Document.prototype.startViewTransition = function (
        this: Document,
        callback?: ViewTransitionUpdateCallback,
      ) {
        w.transitions++;
        return start.call(this, callback);
      };
    });
  });

  test('a click on a header link runs one view transition and ends on the new page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'About and doctors' }).click();
    await expect(page).toHaveURL('/about-us');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await countTransitions(page)).toBe(1);
    expect(await page.locator('h1').innerText()).not.toBe('');
    await expect(page).toHaveTitle(/About/i);
  });

  test('with reduced motion the page still changes', async ({ browser, baseURL, viewport }) => {
    const page = await browser.newPage({ baseURL, viewport: viewport!, reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Procedures' }).click();
    await expect(page).toHaveURL('/services');
    await expect(page.locator('h1')).toBeVisible();
    await page.close();
  });
});

test.describe('what is not on the site', () => {
  for (const path of ['/', '/services', '/about-us', '/consultation', '/procedures/liposuction']) {
    test(`${path} has no canvas and asks for no WebGL assets`, async ({ page }) => {
      const requests: string[] = [];
      page.on('request', (request) => requests.push(request.url()));
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(await page.locator('canvas').count()).toBe(0);
      expect(requests.filter((url) => /three|\.glb|webgl/i.test(url))).toEqual([]);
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

  test('patient photographs are shown as published', async ({ page }) => {
    await page.goto('/');
    const photographs = page.locator('#results img');
    const count = await photographs.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const photograph = photographs.nth(i);
      await photograph.scrollIntoViewIfNeeded();
      const style = await photograph.evaluate((img) => {
        for (const node of [img, img.parentElement!]) {
          const css = getComputedStyle(node);
          if (
            css.filter !== 'none' ||
            css.clipPath !== 'none' ||
            css.transform !== 'none' ||
            (css.maskImage && css.maskImage !== 'none')
          )
            return `${node.tagName}: ${css.filter} ${css.clipPath} ${css.transform} ${css.maskImage}`;
        }
        return '';
      });
      expect(style, `photograph ${i}`).toBe('');
    }
  });
});

test('with reduced motion the hero does not pin and shows all four manifesto lines', async ({
  browser,
  baseURL,
  viewport,
}) => {
  const page = await browser.newPage({ baseURL, viewport: viewport!, reducedMotion: 'reduce' });
  await page.goto('/');
  expect(manifesto).toHaveLength(4);
  await expect(page.locator('.flip-stage')).toHaveCSS('position', 'relative');
  const { stage, screen } = await page.evaluate(() => ({
    stage: document.querySelector('.flip-stage')!.getBoundingClientRect().height,
    screen: innerHeight,
  }));
  expect(stage).toBeLessThanOrEqual(screen * 1.25);
  for (const line of manifesto) await expect(page.locator('.flip-plain').getByText(line)).toBeVisible();
  await page.close();
});

test.describe('home page links and treatments', () => {
  test('the hero offers a Scroll down link to the concerns', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: 'Scroll down' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '#procedures');
    await link.click();
    await expect(page.locator('section.concerns')).toBeInViewport();
  });

  test('pointing at a treatment shows its picture', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile', 'The picture appears from 1024px');
    await page.goto('/');
    const remedies = page.locator('.remedies');
    await remedies.scrollIntoViewIfNeeded();
    await expect(remedies.locator('.remedy')).toHaveCount(6);
    await remedies.getByRole('link', { name: /Sculptra/ }).hover();
    await expect(remedies.locator('.remedy-stage')).toHaveAttribute('data-picture', 'Sculptra');
  });
});
