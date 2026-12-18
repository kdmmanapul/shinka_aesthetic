import { type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';

const linear = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (r: number, g: number, b: number) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/** Contrast of a piece of type against the pixels actually behind it, at its least favourable tenth. */
async function contrastOnScene(page: Page, element: Locator) {
  // As wide as the words, because a paragraph's box can reach past them, and as tall as its lines.
  const box = await element.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const words = range.getBoundingClientRect();
    const lines = node.getBoundingClientRect();
    return { x: words.x, width: words.width, y: lines.y, height: lines.height };
  });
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
  if (box.y < 0 || box.y + box.height > height || box.width === 0) return null;
  const clip = {
    x: Math.max(0, box.x),
    y: box.y,
    width: Math.min(box.width, width - box.x),
    height: box.height,
  };
  const hide = await page.addStyleTag({
    // The booking bar lies over whatever scrolls beneath it, so it is not what the type stands on.
    content:
      '.booking-bar { display: none !important } main * { transition: none !important; color: transparent !important; text-decoration-color: transparent !important }',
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

/** Lists the type of one area that falls short of WCAG AA where it stands now. */
export async function weakType(page: Page, area: Locator) {
  const weak: string[] = [];
  let measured = 0;
  for (const element of await area
    .locator('h1, h2, h3, p:not(.sr-only), dt, dd, .procedure-link, [role=tab]')
    .all()) {
    if (!(await element.isVisible())) continue;
    const large = await element.evaluate((node) => parseFloat(getComputedStyle(node).fontSize) >= 24);
    const ratio = await contrastOnScene(page, element);
    if (ratio === null) continue;
    measured++;
    if (ratio < (large ? 3 : 4.5))
      weak.push(`${ratio.toFixed(2)} ${(await element.innerText()).slice(0, 40)}`);
  }
  return { weak, measured };
}
