import { expect, test, type Page } from '@playwright/test';

/** Fails the test if any tap target in the visible tab bar or top bar is under 44 px. */
async function expectChromeTargets(page: Page) {
  for (const el of await page.locator('nav[aria-label="Sections"] a, header button, header a').all()) {
    const box = await el.boundingBox();
    expect(box, 'tap target has a box').not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
}

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e;
  });
});

test('Reference opens by default with cards, favourites and checklist', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveURL(/#\/reference$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Quick reference' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'IMAGE QUALITY', exact: true })).toBeVisible();
  await expectChromeTargets(page);
  await expectNoHorizontalScroll(page);

  // Star a card: it appears in Favourites and survives a reload.
  await page.getByRole('button', { name: 'Add FILM SIMULATION to favourites' }).click();
  await expect(page.locator('#favourites')).toBeVisible();
  await page.reload();
  await expect(page.locator('#fav-film-simulation')).toBeVisible();

  // Checklist ticks persist and reset.
  const first = page.getByRole('checkbox').first();
  await first.check();
  await page.reload();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
  await page.getByRole('button', { name: 'Reset checklist' }).click();
  await expect(page.getByRole('checkbox').first()).not.toBeChecked();
});

test('Metering: scene picker answers in two taps', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Metering' }).click();
  await page.getByRole('link', { name: 'Snow or beach' }).click();
  await expect(page).toHaveURL(/#\/metering\/scene-snow$/);
  const answer = page.locator('#metering-scene-snow');
  await expect(answer).toBeInViewport();
  await expect(answer).toContainText('+1 to +1⅔');
  await expectNoHorizontalScroll(page);
});

test('WB: shift grid tints the sample live', async ({ page }) => {
  await page.goto('./#/wb/shift');
  const matrix = page.locator('#wb-shift feColorMatrix');
  const before = await matrix.getAttribute('values');
  await page.getByRole('button', { name: 'R plus one' }).click();
  await page.getByRole('button', { name: 'R plus one' }).click();
  await expect(page.locator('#wb-shift')).toContainText('R +2');
  expect(await matrix.getAttribute('values')).not.toBe(before);
  await expectNoHorizontalScroll(page);
});

test('DoF: 35 mm f/8 shows the 7.69 m hyperfocal and responds to controls', async ({ page }) => {
  await page.goto('./#/dof');
  await page.getByRole('radio', { name: '35 f/1.2' }).click();
  await page.getByRole('button', { name: '3 m' }).click();
  const result = page.locator('#dof-result');
  // Step the aperture to f/8 from wherever it is.
  for (let i = 0; i < 30; i++) {
    const shown = await page.getByRole('group', { name: 'Aperture' }).innerText();
    if (/f\/8\b/.test(shown)) break;
    const wider = /f\/(9|1\d|2\d)/.test(shown);
    await page.getByRole('button', { name: wider ? 'Previous Aperture' : 'Next Aperture' }).click();
  }
  await expect(result).toContainText('7.69 m');
  await expect(result).toContainText('2.16 m');
  await expect(result).toContainText('4.90 m');

  // Zoom lens limits the aperture.
  await page.getByRole('radio', { name: '50-230' }).click();
  await page.getByRole('button', { name: '230' }).click();
  for (let i = 0; i < 20; i++) {
    const prev = page.getByRole('button', { name: 'Previous Aperture' });
    if (await prev.isDisabled()) break;
    await prev.click();
  }
  await expect(page.getByRole('group', { name: 'Aperture' })).toContainText('f/6.7');

  // Zone focus mode.
  await page.getByRole('tab', { name: 'Zone focus' }).click();
  await expect(page).toHaveURL(/#\/dof\/zone$/);
  await expect(page.getByText('Set the focus ring to')).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('More: links to Composition, Lenses and Settings; decoder explains my lenses', async ({ page }) => {
  await page.goto('./#/more');
  await expect(page.getByRole('link', { name: /Composition/ }).first()).toBeVisible();
  await page.getByRole('link', { name: /^Lenses/ }).click();
  await expect(page).toHaveURL(/#\/lenses$/);
  await expect(page.getByRole('link', { name: 'More', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.goto('./#/lenses/decoder');
  await page.getByRole('button', { name: '7Artisans 35mm F1.2 Mark II' }).click();
  await expect(page.locator('#lenses-decoder')).toContainText('Mark II');
  await page.goto('./#/composition/verticals');
  await expect(page.locator('#composition-verticals')).toBeInViewport();
  await expectNoHorizontalScroll(page);
});

test('Search finds "spot" and "film simulation" and jumps to the card', async ({ page }) => {
  await page.goto('./#/dof');
  await page.getByRole('button', { name: 'Search settings and topics' }).click();
  await page.getByRole('searchbox', { name: 'Search' }).fill('film simulation');
  await page.getByRole('list', { name: 'Results' }).getByRole('link').first().click();
  await expect(page).toHaveURL(/#\/reference\/film-simulation$/);
  await expect(page.locator('#reference-film-simulation')).toBeInViewport();

  await page.getByRole('button', { name: 'Search settings and topics' }).click();
  await page.getByRole('searchbox', { name: 'Search' }).fill('spot');
  await expect(page.getByRole('list', { name: 'Results' })).toContainText('SPOT');
  await page.keyboard.press('Enter');
  await expect(page).not.toHaveURL(/#\/dof/);
});

test('Theme toggle cycles light, dark and night and is remembered', async ({ page }) => {
  await page.goto('./');
  const html = page.locator('html');
  const start = await html.getAttribute('data-theme');
  const button = page.getByRole('button', { name: /theme/i });
  const seen = new Set([start]);
  for (let i = 0; i < 3; i++) {
    await button.click();
    seen.add(await html.getAttribute('data-theme'));
  }
  expect([...seen].sort()).toEqual(['dark', 'light', 'night']);
  await button.click();
  const chosen = await html.getAttribute('data-theme');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', chosen!);
});

test('Reopening lands on the last tab', async ({ page }) => {
  await page.goto('./#/wb');
  await expect(page.getByRole('heading', { level: 1, name: 'White balance' })).toBeVisible();
  await page.goto('./');
  await expect(page).toHaveURL(/#\/wb$/);
});

test('Works offline after one visit', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return !!reg.active;
  });
  // Let the service worker take control and finish precaching.
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto('./#/dof');
  await expect(page.getByRole('heading', { level: 1, name: 'Depth of field' })).toBeVisible();
  await page.goto('./#/lenses');
  await expect(page.getByRole('heading', { level: 1, name: 'Lenses' })).toBeVisible();
  await context.setOffline(false);
});

test.describe('Save as an app on iPhone', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  });

  test('banner shows Add to Home Screen steps and stays dismissed', async ({ page }) => {
    await page.goto('./#/dof');
    const banner = page.getByRole('complementary', { name: 'Install the app' });
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Show me how' }).click();
    await expect(banner).toContainText('Add to Home Screen');
    await banner.getByRole('button', { name: 'Dismiss install prompt' }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Depth of field' })).toBeVisible();
    await expect(banner).toBeHidden();
  });

  test('Settings keeps the install steps after dismissing', async ({ page }) => {
    await page.goto('./#/more');
    await page.getByRole('link', { name: 'Save as an app' }).click();
    await expect(page).toHaveURL(/#\/settings\/install$/);
    await expect(page.locator('#settings-install')).toContainText('Add to Home Screen');
  });

  test('is hidden when already running from the Home Screen', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
    await page.goto('./#/reference');
    await expect(page.getByRole('heading', { level: 1, name: 'Quick reference' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Install the app' })).toHaveCount(0);
    await page.goto('./#/settings/install');
    await expect(page.locator('#settings-install')).toContainText('Installed');
  });
});
