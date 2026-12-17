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
  const email = new URL((await page.getByRole('link', { name: 'Send by email' }).getAttribute('href'))!);
  expect(email.pathname).toBe('clinic@shinka.ph');

  await page.getByRole('button', { name: 'Change the details' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('Test Visitor');
  await expect(page.getByLabel('Procedure of interest')).toHaveValue('rhinoplasty');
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

test('the closing section of a page hands its choice to the booking form', async ({ page }) => {
  await page.goto('/');
  const start = page.locator('#visit');
  await start.getByLabel('What would you like to improve?').selectOption('hair-transplant');
  await start.getByRole('button', { name: 'Start booking' }).click();
  await expect(page).toHaveURL('/consultation?procedure=hair-transplant');
  await expect(page.getByLabel('Procedure of interest')).toHaveValue('hair-transplant');

  // On a procedure page the choice is already made.
  await page.goto('/procedures/botox');
  await expect(page.locator('#visit').getByLabel('What would you like to improve?')).toHaveValue('botox');
});

test('phone, WhatsApp, Messenger and map links are within reach of the form', async ({ page }) => {
  await page.goto('/consultation');
  for (const area of [page.getByRole('main'), page.getByRole('contentinfo')]) {
    await expect(area.getByRole('link', { name: '+63 960 649 6914' })).toHaveAttribute(
      'href',
      'tel:+639606496914',
    );
    await expect(area.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      /wa\.me\/639606496914/,
    );
  }
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'Messenger' })).toHaveAttribute('href', /m\.me/);
  await expect(footer.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute(
    'href',
    /google\.com\/maps/,
  );
});
