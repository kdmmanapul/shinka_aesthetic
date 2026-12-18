import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { faq } from '../src/content/faq';
import { pair, proofCases } from '../src/content/proof';

const words = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

test.describe('proof gallery', () => {
  test('every case shows a before and an after, each with its own description', async ({ page }) => {
    await page.goto('/proof-gallery');
    const cards = page.locator('main figure');
    await expect(cards).toHaveCount(proofCases.length);
    for (const [i, item] of proofCases.entries()) {
      const card = cards.nth(i);
      await expect(card.locator('img')).toHaveCount(item.views.length * 2);
      for (const view of item.views) {
        for (const { src, alt, half } of pair(item, view).halves) {
          const picture = card.locator(`img[src="${src}"]`);
          await expect(picture, src).toHaveAttribute('alt', alt);
          expect(alt, src).toMatch(/^(Before|After) .{10,}view\./);
          // The visible word beside each picture is the same one its description starts with.
          await expect(picture.locator('xpath=following-sibling::span[@class="proof-label"]')).toHaveText(
            half,
          );
        }
      }
    }
  });

  test('every picture is a file that answers with an image', async ({ page, request }) => {
    test.skip(test.info().project.name === 'mobile', 'Same files on every device');
    await page.goto('/proof-gallery');
    const sources = await page
      .locator('main img')
      .evaluateAll((all) => all.map((img) => img.getAttribute('src')!));
    expect(sources).toHaveLength(new Set(sources).size);
    for (const src of sources) {
      const response = await request.get(src);
      expect(response.status(), src).toBe(200);
      expect(response.headers()['content-type'], src).toMatch(/^image\//);
    }
    const expected = proofCases.flatMap((item) =>
      item.views.flatMap((view) => pair(item, view).halves.map(({ src }) => src)),
    );
    expect(sources.sort()).toEqual(expected.sort());
  });

  test('the view switcher changes both pictures and which button is pressed', async ({ page }) => {
    await page.goto('/proof-gallery');
    const item = proofCases.find(({ views }) => views.length > 2)!;
    const card = page.locator('main figure', { hasText: item.caption }).first();
    await card.scrollIntoViewIfNeeded();
    const buttons = card.getByRole('group').getByRole('button');
    await expect(buttons).toHaveCount(item.views.length);
    for (const [i, view] of item.views.entries()) {
      await buttons.nth(i).click();
      for (const [j, other] of item.views.entries()) {
        await expect(buttons.nth(j)).toHaveAttribute('aria-pressed', String(i === j));
        for (const { src } of pair(item, other).halves) {
          const picture = card.locator(`img[src="${src}"]`);
          if (other === view) await expect(picture).toBeVisible();
          else await expect(picture).toBeHidden();
        }
      }
    }
  });

  test('the home page shows one picture pair per highlight and leads to the gallery', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#proof');
    await expect(section.getByRole('heading', { name: 'Shinka Proof Gallery' })).toBeVisible();
    await expect(section.locator('figure')).toHaveCount(6);
    await expect(section.locator('img')).toHaveCount(12);
    await expect(section.getByRole('link', { name: 'See the full gallery' })).toHaveAttribute(
      'href',
      '/proof-gallery',
    );
  });
});

test.describe('questions', () => {
  test('open and close with the keyboard', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile', 'Needs a keyboard');
    await page.goto('/faq');
    const first = page.locator('details').first();
    const summary = first.locator('summary');
    await summary.focus();
    await expect(first).not.toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(first).not.toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(first).toHaveAttribute('open', '');
  });

  test('the FAQPage data holds exactly the questions and answers on the page', async ({ page }) => {
    await page.goto('/faq');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const data = blocks.map((block) => JSON.parse(block)).find((block) => block['@type'] === 'FAQPage');
    const visible = await page.locator('details').evaluateAll((all) =>
      all.map((details) => ({
        name: details.querySelector('summary')!.textContent,
        text: details.querySelector('div > p')!.textContent,
      })),
    );
    expect(visible).toHaveLength(faq.flatMap(({ questions }) => questions).length);
    expect(data.mainEntity.map((q: { name: string }) => words(q.name))).toEqual(
      visible.map(({ name }) => words(name)),
    );
    expect(
      data.mainEntity.map((q: { acceptedAnswer: { text: string } }) => words(q.acceptedAnswer.text)),
    ).toEqual(visible.map(({ text }) => words(text)));
  });

  test('the home page offers the first questions and a way to the rest', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#first-visit');
    await expect(section.locator('details').first()).toBeAttached();
    await expect(section.getByRole('link', { name: 'Read all questions' })).toHaveAttribute('href', '/faq');
  });
});

async function walk(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    scrollTo(0, 0);
  });
}

for (const path of ['/proof-gallery', '/faq']) {
  test(`${path} has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await walk(page);
    // Opens every question, so the answers are inspected too.
    await page.locator('details').evaluateAll((all) => all.forEach((d) => d.setAttribute('open', '')));
    const found = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .exclude('.clearing')
      .analyze();
    expect(
      found.violations.map(
        ({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`,
      ),
    ).toEqual([]);
  });
}
