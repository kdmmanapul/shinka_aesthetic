import { expect, type Page, test } from '@playwright/test';

/** Runs against a server without a connected inbox, so nothing is ever sent to the clinic. */
const fill = async (page: Page) => {
  await page.getByLabel('Full name').fill('Test Visitor');
  await page.getByLabel('Mobile number').fill('0917 123 4567');
  await page.getByLabel(/I agree that SHINKA/).check();
};
const submit = (page: Page) => page.getByRole('button', { name: 'Prepare my request' }).click();

const nextWeekday = (day: number) => {
  const date = new Date();
  do date.setUTCDate(date.getUTCDate() + 1);
  while (date.getUTCDay() !== day);
  date.setUTCDate(date.getUTCDate() + 7);
  return date.toISOString().slice(0, 10);
};

test('a visitor can go from a procedure to a finished request', async ({ page }) => {
  await page.goto('/procedures/rhinoplasty');
  await page.getByRole('main').getByRole('link', { name: 'Book a consultation' }).first().click();
  await expect(page).toHaveURL('/consultation?procedure=rhinoplasty');
  await expect(page.getByLabel('Procedure of interest')).toHaveValue('rhinoplasty');

  await fill(page);
  await page.getByLabel('Preferred consultation date').fill(nextWeekday(3));
  await page.getByLabel('What would you like to improve?').fill('A softer profile & bridge');
  await submit(page);

  await expect(page.getByRole('heading', { name: 'One last step.' })).toBeFocused();
  await expect(page.getByText('has not been sent yet')).toBeVisible();
  const whatsapp = new URL(
    (await page.getByRole('link', { name: 'Send by WhatsApp' }).getAttribute('href'))!,
  );
  expect(whatsapp.origin + whatsapp.pathname).toBe('https://wa.me/639606496914');
  const message = whatsapp.searchParams.get('text');
  expect(message).toContain('Name: Test Visitor');
  expect(message).toContain('Procedure of interest: Rhinoplasty');
  expect(message).toContain('A softer profile & bridge');
  // Gmail in the browser on a computer, the visitor's own email app on a phone.
  const onPhone = test.info().project.name === 'mobile';
  if (!onPhone) {
    const gmail = new URL((await page.getByRole('link', { name: 'Send by Gmail' }).getAttribute('href'))!);
    expect(gmail.origin).toBe('https://mail.google.com');
    expect(gmail.searchParams.get('to')).toBe('clinic@shinka.ph');
    expect(gmail.searchParams.get('body')).toBe(message);
  }
  const mail = page.getByRole('link', { name: onPhone ? 'Send by email' : 'Use your own email app' });
  const email = new URL((await mail.getAttribute('href'))!);
  expect(email.pathname).toBe('clinic@shinka.ph');
  expect(email.searchParams.get('body')).toBe(message);

  await page.getByRole('button', { name: 'Change the details' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('Test Visitor');
  await expect(page.getByLabel('Procedure of interest')).toHaveValue('rhinoplasty');
});

test('the Messenger button opens the chat and copies the message', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await context.route('https://m.me/**', (route) => route.fulfill({ body: 'The chat' }));
  await page.goto('/consultation');
  await fill(page);
  await submit(page);
  const [chat] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'Send by Messenger' }).click(),
  ]);
  const link = new URL(chat.url());
  expect(link.origin + link.pathname).toBe('https://m.me/61585568500371');
  expect(link.searchParams.get('text')).toContain('Name: Test Visitor');
  await expect(page.getByRole('status')).toContainText('Your message is copied.');
  await page.bringToFront();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\r\n/g, '\n')).toBe(link.searchParams.get('text'));
});

test('mistakes are explained, announced and keep what was typed', async ({ page }) => {
  await page.goto('/consultation');
  await page.getByLabel('Mobile number').fill('12');
  await submit(page);
  await expect(page.getByLabel('Full name')).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveAccessibleDescription('Enter your full name.');
  await expect(page.getByText('Enter a valid mobile number')).toBeVisible();
  await expect(page.getByText('Please agree to be contacted')).toBeVisible();
  await expect(page.getByLabel('Mobile number')).toHaveValue('12');
});

test('the clinic is closed on Sundays, and an email reply needs an address', async ({ page }) => {
  await page.goto('/consultation');
  await fill(page);
  await page.getByLabel('Preferred consultation date').fill(nextWeekday(0));
  await page.getByLabel('Email', { exact: true }).check();
  await submit(page);
  await expect(page.getByText('The clinic is closed on Sundays')).toBeVisible();
  await expect(page.getByText('Enter your email address')).toBeVisible();
});

test('phone, WhatsApp, Messenger and map links are on the page', async ({ page }) => {
  await page.goto('/consultation');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: '+63 960 649 6914' })).toHaveAttribute(
    'href',
    'tel:+639606496914',
  );
  await expect(main.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me\/639606496914/);
  await expect(main.getByRole('link', { name: 'Messenger' })).toHaveAttribute('href', /m\.me/);
  await expect(main.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute(
    'href',
    /maps\.app\.goo\.gl|google\.com\/maps/,
  );
});

test('booking follows the procedure being read, from the header and from the phone bar', async ({ page }) => {
  const phone = test.info().project.name === 'mobile';
  await page.goto('/procedures/blepharoplasty');
  const header = page
    .locator('.site-header')
    .getByRole('link', { name: phone ? 'Book' : /^Book a consultation/ });
  await expect(header).toHaveAttribute('href', '/consultation?procedure=blepharoplasty');
  await header.click();
  await expect(page).toHaveURL('/consultation?procedure=blepharoplasty');
  await expect(page.getByLabel('Procedure of interest')).toHaveValue('blepharoplasty');

  await page.goto('/');
  await expect(page.locator('.site-header').getByRole('link', { name: /^Book/ }).first()).toHaveAttribute(
    'href',
    '/consultation',
  );
});

test.describe('the phone booking bar', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name === 'desktop', 'Small screens only');
  });

  test('appears while the header is away, and carries the procedure', async ({ page }) => {
    await page.goto('/procedures/rhinoplasty');
    // Scrolling while the page is still settling would read as scrolling back up.
    await expect(page.locator('html')).toHaveAttribute('data-figure', /on|off/, { timeout: 20_000 });
    const bar = page.locator('.booking-bar');
    await expect(bar).toHaveAttribute('data-place', 'top');
    await expect(bar).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(bar).toHaveAttribute('data-place', 'away');
    await expect(bar).toBeInViewport();
    await expect(bar.getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
      'href',
      '/consultation?procedure=rhinoplasty',
    );
    await expect(bar.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me\/639606496914/);
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(bar).toHaveAttribute('data-place', 'back');
    await expect(bar).not.toBeInViewport();
  });

  test('is not on the booking page itself', async ({ page }) => {
    await page.goto('/consultation');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.booking-bar')).toHaveCount(0);
  });
});
