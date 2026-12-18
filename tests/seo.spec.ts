import { expect, test, type APIRequestContext } from '@playwright/test';

interface Page {
  path: string;
  html: string;
}

const attribute = (html: string, pattern: RegExp) => {
  const value = html.match(pattern)?.[1];
  return value?.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
};

async function sitemapPaths(request: APIRequestContext) {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) =>
    new URL(url ?? '').pathname.replace(/^$/, '/'),
  );
}

async function readAll(request: APIRequestContext): Promise<Page[]> {
  const paths = await sitemapPaths(request);
  return Promise.all(
    paths.map(async (path) => {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      return { path, html: await response.text() };
    }),
  );
}

test.describe('search and answer engines', () => {
  let pages: Page[] = [];
  test.beforeAll(async ({ playwright, baseURL }) => {
    test.skip(test.info().project.name === 'mobile', 'Same HTML on every device');
    const request = await playwright.request.newContext({ baseURL });
    pages = await readAll(request);
    await request.dispose();
  });

  test('every sitemap address is unique, and includes the new pages', () => {
    const paths = pages.map(({ path }) => path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(expect.arrayContaining(['/', '/proof-gallery', '/faq']));
  });

  test('each page has one heading, a short title, a description and its own canonical', () => {
    for (const { path, html } of pages) {
      expect(html.match(/<h1[\s>]/g), `${path} h1`).toHaveLength(1);

      const title = attribute(html, /<title>([^<]*)<\/title>/);
      expect(title, `${path} title`).toBeTruthy();
      expect(title!.length, `${path} title length`).toBeLessThan(70);

      const description = attribute(html, /<meta name="description" content="([^"]*)"/);
      expect(description, `${path} description`).toBeTruthy();
      expect(description!.length, `${path} description length`).toBeGreaterThanOrEqual(70);
      expect(description!.length, `${path} description length`).toBeLessThanOrEqual(170);

      const canonical = attribute(html, /<link rel="canonical" href="([^"]*)"/);
      expect(canonical && new URL(canonical).pathname, `${path} canonical`).toBe(path);
    }
  });

  test('titles and descriptions are not repeated across pages', () => {
    const titles = pages.map(({ html }) => attribute(html, /<title>([^<]*)<\/title>/));
    const descriptions = pages.map(({ html }) =>
      attribute(html, /<meta name="description" content="([^"]*)"/),
    );
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  test('every JSON-LD block parses and names its context', () => {
    for (const { path, html } of pages) {
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
      expect(blocks.length, `${path} has structured data`).toBeGreaterThan(0);
      for (const [, json] of blocks) {
        const data = JSON.parse(json ?? '');
        expect(data['@context'], path).toBe('https://schema.org');
      }
    }
  });
});

test.describe('redirects', () => {
  const REDIRECTS = [
    ['/gallery', '/proof-gallery'],
    ['/before-and-after', '/proof-gallery'],
    ['/before-after', '/proof-gallery'],
    ['/results', '/proof-gallery'],
    ['/proof', '/proof-gallery'],
    ['/faqs', '/faq'],
    ['/contact', '/consultation'],
    ['/treatments', '/services'],
  ] as const;

  for (const [from, to] of REDIRECTS) {
    test(`${from} moves permanently to ${to}`, async ({ request }) => {
      test.skip(test.info().project.name === 'mobile', 'Same response on every device');
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(to);
    });
  }
});

test.describe('robots.txt', () => {
  test('answer engines may read everything and training crawlers may not', async ({ request }) => {
    test.skip(test.info().project.name === 'mobile', 'Same response on every device');
    const text = await (await request.get('/robots.txt')).text();
    const groups = text.split(/\n\s*\n/).map((block) => ({
      agents: [...block.matchAll(/^User-Agent: (.+)$/gim)].map(([, agent]) => (agent ?? '').trim()),
      disallow: [...block.matchAll(/^Disallow: (.*)$/gim)].map(([, rule]) => (rule ?? '').trim()),
      allow: [...block.matchAll(/^Allow: (.*)$/gim)].map(([, rule]) => (rule ?? '').trim()),
    }));
    const groupFor = (agent: string) => groups.find((group) => group.agents.includes(agent));

    expect(groupFor('*')?.allow).toContain('/');
    expect(groupFor('*')?.disallow).not.toContain('/');
    for (const agent of ['GPTBot', 'ClaudeBot', 'CCBot']) {
      expect(groupFor(agent)?.disallow, agent).toContain('/');
    }
    for (const agent of [
      'OAI-SearchBot',
      'ChatGPT-User',
      'Claude-SearchBot',
      'Claude-User',
      'PerplexityBot',
    ]) {
      expect(groupFor(agent), `${agent} falls through to *`).toBeUndefined();
    }
    const google = groupFor('Google-Extended');
    expect(google?.allow).toContain('/');
    expect(google?.disallow).toEqual(['/assets/images/proof/']);
    expect(text).toMatch(/Sitemap: .+\/sitemap\.xml/);
  });
});
