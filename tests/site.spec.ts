import { expect, test } from '@playwright/test';
import { procedures } from '../src/content/procedures';

const PAGES = [
  '/',
  '/services',
  '/about-us',
  '/consultation',
  '/procedures/rhinoplasty',
  '/proof-gallery',
  '/faq',
];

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
    await expect(page.getByRole('link', { name: 'See procedures' })).toBeVisible();
  });

  test('the sitemap lists every page and robots.txt points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(6 + procedures.length);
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
      const stage = path === '/' || path.startsWith('/procedures') ? 'data-figure' : 'data-sand';
      // The proof gallery is plain paper, with no scene behind it.
      if (path !== '/proof-gallery') {
        await expect(page.locator('html')).toHaveAttribute(stage, /on|off/, { timeout: 20_000 });
      }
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
    const clinic = blocks
      .flatMap((block) => {
        const data = JSON.parse(block);
        return data['@graph'] ?? [data];
      })
      .find((data) => data['@type'] === 'MedicalClinic');
    expect(clinic.openingHoursSpecification).toMatchObject({ opens: '09:00', closes: '18:00' });
    expect(clinic.openingHoursSpecification.dayOfWeek).not.toContain('Sunday');
    expect(clinic.address.streetAddress).toContain('5201 Luz Drive');
  });

  test('the whole home page can be read without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    for (const text of [
      'We don’t change',
      'Natural results age beautifully.',
      'Dr. Kristina Joy W. Caras',
      '5201 Luz Drive',
    ]) {
      await expect(page.getByText(text).first()).toBeVisible();
    }
    await context.close();
  });
});

test('every photograph is prepared beforehand, so the server never has to resize one', async ({
  page,
  request,
}) => {
  test.skip(test.info().project.name === 'mobile', 'Same files on every device');
  const files = new Set<string>();
  for (const path of ['/', '/about-us']) {
    await page.goto(path);
    const sources = await page
      .locator('img[srcset*="-640.webp"], img[srcset*="/_next/image"]')
      .evaluateAll((all) => all.flatMap((img) => [img.getAttribute('src')!, img.getAttribute('srcset')!]));
    for (const source of sources) for (const file of source.split(',')) files.add(file.trim().split(' ')[0]!);
  }
  expect(files.size).toBeGreaterThan(10);
  for (const file of files) {
    expect(file).not.toContain('/_next/image');
    expect((await request.get(file)).status(), file).toBe(200);
  }
  // Resizing on request took more than 512 MB of memory, which small servers do not have.
  const resized = await request.get(
    '/_next/image?url=%2Fassets%2Fimages%2Fdoctors%2Fhermoso.webp&w=640&q=75',
  );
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

  test('concern tabs work with the arrow keys', async ({ page }) => {
    await page.goto('/');
    const face = page.getByRole('tab', { name: 'Face' });
    await face.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Body' })).toBeFocused();
    await expect(
      page.getByRole('tabpanel', { name: 'Body' }).getByRole('link', { name: 'Liposuction' }),
    ).toBeVisible();
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Wellness' })).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('header', () => {
  test('steps aside on the way down and returns on the way up', async ({ page }) => {
    await page.goto('/about-us');
    const header = page.locator('.site-header');
    await expect(page.locator('html')).toHaveAttribute('data-sand', /on|off/, { timeout: 20_000 });
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(header).toHaveAttribute('data-place', 'away');
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(header).toHaveAttribute('data-place', 'back');
  });

  test('the small-screen menu opens, closes with Escape and returns focus', async ({ page }) => {
    test.skip(test.info().project.name === 'desktop', 'Small screens only');
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Menu' });
    await open.click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await page.getByRole('dialog').getByRole('link', { name: 'Procedures' }).click();
    await expect(page).toHaveURL('/services');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
  });

  test('music is off, and not downloaded, until asked for', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/assets/audio/')) asked.push(request.url());
    });
    if (test.info().project.name === 'mobile') {
      await page.goto('/');
      await page.getByRole('button', { name: 'Menu' }).click();
    } else await page.goto('/');
    const sound = page.getByRole('button', { name: 'Music' }).locator('visible=true');
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    expect(asked).toEqual([]);
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => asked.length).toBe(1);
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
  });
});
