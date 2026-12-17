import { expect, test } from '@playwright/test';
import { procedures } from '../src/content/procedures';

const PAGES = ['/', '/services', '/about-us', '/consultation', '/procedures/rhinoplasty'];

test.describe('addresses', () => {
  test('every procedure page answers with its own heading, title and canonical', async ({ request }) => {
    test.skip(test.info().project.name === 'mobile', 'Same HTML on every device');
    expect(procedures).toHaveLength(47);
    for (const { slug, name } of procedures) {
      const response = await request.get(`/procedures/${slug}`);
      expect(response.status(), slug).toBe(200);
      const html = (await response.text()).replaceAll('&amp;', '&');
      expect(html, slug).toContain(name);
      expect(html, slug).toContain(`/procedures/${slug}"/>`);
    }
  });

  for (const [from, to] of [
    ['/about', '/about-us'],
    ['/doctors', '/about-us#doctors'],
    ['/procedures', '/services'],
    ['/book', '/consultation'],
  ] as const) {
    test(`${from} redirects to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(to);
    });
  }

  test('unknown addresses answer 404 with a way back', async ({ page }) => {
    const response = await page.goto('/procedures/not-a-procedure');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'There is nothing to see here.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'See procedures' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to the start', exact: true })).toBeVisible();
  });

  test('the sitemap lists every page and robots.txt points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(4 + procedures.length);
    expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml');
  });

  test('every internal link leads somewhere', async ({ page, request }) => {
    test.skip(test.info().project.name === 'mobile', 'Same links on every device');
    const links = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      for (const href of await page
        .locator('a[href^="/"]')
        .evaluateAll((all) => all.map((a) => a.getAttribute('href')!))) {
        links.add(href);
      }
    }
    for (const href of links) {
      const [path = '', hash] = href.split('#');
      const response = await request.get(path);
      expect(response.status(), href).toBe(200);
      if (hash) expect(await response.text(), href).toContain(`id="${hash}"`);
    }
  });
});

test.describe('pages', () => {
  for (const path of PAGES) {
    test(`${path} loads cleanly, with one h1 and no sideways scroll`, async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
      page.on('pageerror', (error) => problems.push(error.message));
      page.on(
        'response',
        (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`),
      );
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1')).toHaveCount(1);
      for (const width of [320, test.info().project.name === 'mobile' ? 390 : 1024]) {
        await page.setViewportSize({ width, height: 800 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `${width}px`,
        ).toBeLessThanOrEqual(width);
      }
      expect(problems).toEqual([]);
    });
  }

  test('structured data is valid JSON and names the clinic, its hours and its address', async ({ page }) => {
    await page.goto('/');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const clinic = blocks.map((block) => JSON.parse(block)).find((data) => data['@type'] === 'MedicalClinic');
    expect(clinic.openingHoursSpecification).toMatchObject({ opens: '09:00', closes: '18:00' });
    expect(clinic.openingHoursSpecification.dayOfWeek).not.toContain('Sunday');
    expect(clinic.address.streetAddress).toContain('5201 Luz Drive');
  });

  test('the whole home page can be read without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    for (const text of [
      'Refined with care.',
      'We don’t change who you are.',
      'Choose what you want to improve.',
      'Skinfill Bacio',
      'Fresh result, still looks like me.',
      'Dr. Kristina Joy W. Caras',
      '5201 Luz Drive',
    ]) {
      await expect(page.getByText(text).first()).toBeVisible();
    }
    await context.close();
  });
});

test('every picture is prepared beforehand, so the server never has to resize one', async ({
  page,
  request,
}) => {
  test.skip(test.info().project.name === 'mobile', 'Same files on every device');
  const files = new Set<string>();
  for (const path of [...PAGES, '/not-a-page']) {
    await page.goto(path);
    const sources = await page
      .locator('img, source')
      .evaluateAll((all) =>
        all.flatMap((node) => [node.getAttribute('src') ?? '', node.getAttribute('srcset') ?? '']),
      );
    for (const source of sources)
      for (const file of source.split(',')) if (file) files.add(file.trim().split(' ')[0]!);
  }
  expect(files.size).toBeGreaterThan(100);
  for (const file of files) {
    expect(file).toMatch(/^\/assets\/(images|photos)\/.+-\d+\.webp$/);
    expect((await request.get(file)).status(), file).toBe(200);
  }
  // Resizing on request took more than 512 MB of memory, which small servers do not have.
  const resized = await request.get('/_next/image?url=%2Fassets%2Fphotos%2Fhero.webp&w=640&q=75');
  expect(resized.status()).toBe(404);
});

test.describe('finding a procedure', () => {
  test('the filter narrows the index and offers help when nothing matches', async ({ page }) => {
    await page.goto('/services');
    const search = page.getByLabel('Find a procedure');
    await search.fill('rhinoplasty');
    await expect(page.locator('main').getByRole('link', { name: /^Rhinoplasty/ })).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: /^Botox/ })).toHaveCount(0);
    await search.fill('zzzz');
    await expect(page.getByText('Nothing matches')).toBeVisible();
    await search.fill('');
    await expect(page.locator('.index-row')).toHaveCount(47);
  });

  test('each concern on the home page leads to its place in the index', async ({ page }) => {
    for (const name of ['Face', 'Body', 'Skin', 'Hair', 'Wellness']) {
      await page.goto('/');
      const concern = page
        .locator('#concerns')
        .getByRole('listitem')
        .filter({
          has: page.getByRole('heading', { name, exact: true }),
        });
      const all = concern.getByRole('link', { name: /^All \d+/ });
      const id = (await all.getAttribute('href'))!.split('#')[1]!;
      await all.click();
      await expect(page).toHaveURL(`/services#${id}`);
      await expect(page.locator(`[id="${id}"]`).getByRole('heading').first()).toBeInViewport();
    }
  });
});

test.describe('header', () => {
  test('stays in reach, with the booking button, all the way down', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 3000));
    const book = page.locator('.site-header').first().getByRole('link', { name: 'Book a consultation' });
    await expect(book).toBeInViewport();
    await book.click();
    await expect(page).toHaveURL('/consultation');
  });

  test('wide screens show every page at once and mark the current one', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile', 'Small screens have the menu');
    await page.goto('/services');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveText(['Procedures', 'Results', 'Doctors', 'About']);
    await expect(nav.getByRole('link', { name: 'Procedures' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('the menu opens, lists the pages, closes with Escape and returns focus', async ({ page }) => {
    test.skip(test.info().project.name === 'desktop', 'Wide screens have no menu');
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Menu' });
    await open.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();
    for (const name of ['Procedures', 'Results', 'Doctors', 'About', 'Book a consultation', 'Call']) {
      await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
    // A link to the page that is already open has to close the menu as well.
    await open.click();
    await menu.getByRole('link', { name: 'Results' }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#results')).toBeInViewport();
    await open.click();
    await menu.getByRole('link', { name: 'Procedures' }).click();
    await expect(page).toHaveURL('/services');
    await expect(menu).toBeHidden();
  });
});
