import { test, expect } from '@playwright/test';

// The built site (npm run build, then out/ served on 4010), with content from the Platform API it was built against.

const PAGES: [string, string][] = [
  ['/', 'We build the systems businesses run on.'],
  ['/products', 'One focused system for each line of work.'],
  ['/writing', 'Writing'],
  ['/changelog', 'Changelog'],
  ['/launches', 'Launches'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
  ['/privacy', 'Privacy'],
  ['/terms', 'Terms'],
];

for (const [path, heading] of PAGES) {
  test(`${path} opens with its heading and no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator('main h1').first()).toContainText(heading);
    await expect(page.locator('footer')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('Health shows the plans read from the API, and /health/pricing opens at them', async ({ page }) => {
  await page.goto('/health/pricing');
  await expect(page.locator('#pricing')).toBeInViewport();
  await expect(page.locator('.pg-plan h3').first()).toBeVisible();
  await expect(page.locator('.pg-price b').first()).toContainText('₹');
  await page.getByRole('radio', { name: 'Monthly' }).check();
  await expect(page.locator('.pg-price span').first()).toContainText('billed monthly');
});

test('Writing lists the articles and each opens with its own page', async ({ page }) => {
  await page.goto('/writing');
  const first = page.locator('a.pg-post').first();
  const title = (await first.locator('.pg-post__title').textContent())!.trim();
  await first.click();
  await expect(page).toHaveURL(/\/(writing|launches)\/[a-z0-9-]+$/);
  await expect(page.locator('h1')).toContainText(title.replace(/\.$/, ''));
});

test('the latest launch has its own page', async ({ page }) => {
  await page.goto('/launches');
  await page.locator('a.sb-pcard').first().click();
  await expect(page).toHaveURL(/\/launches\/[a-z0-9-]+$/);
  await expect(page.locator('.sb-launch h1')).toBeVisible();
});

test('no link on any page still points at an old #route', async ({ page }) => {
  for (const [path] of PAGES) {
    await page.goto(path);
    const old = await page.locator('a[href^="#"]:not([data-in-page])').count();
    expect(old, path).toBe(0);
  }
});

test('the contact form opens WhatsApp with the message', async ({ page, context }) => {
  await page.goto('/contact');
  await page.route('**/public/enquiries', (r) => r.fulfill({ status: 200, body: '{"ok":true}' }));
  // WhatsApp itself is not opened: the test only checks where the new tab was sent.
  await context.route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ status: 200, body: 'WhatsApp' }));
  await page.getByLabel('Name').fill('Test Visitor');
  await page.getByLabel('Phone or email').fill('visitor@example.test');
  const opened = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Write it on WhatsApp' }).click();
  expect((await opened).url()).toContain('wa.me');
});

test('a missing page shows the not-found page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res!.status()).toBe(404);
  await expect(page.getByText("This page isn't here")).toBeVisible();
});

test('Health workflow step 3 switches the step without opening WhatsApp', async ({ page, context }) => {
  await page.goto('/health');
  let popupOpened = false;
  context.on('page', () => { popupOpened = true; });
  const step3 = page.locator('.pg-step', { hasText: 'Send the prescription' });
  await step3.click();
  await expect(step3).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(200);
  expect(popupOpened).toBe(false);
});

test('hovering over Products in the header opens the dropdown automatically', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 1280) <= 720, 'desktop header hover only');
  await page.goto('/');
  const productsBtn = page.locator('.sb-siteheader__menu');
  await productsBtn.hover();
  await expect(productsBtn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.sb-siteheader__drop')).toBeVisible();
  await page.mouse.move(10, 400);
  await expect(page.locator('.sb-siteheader__drop')).toBeHidden();
});
