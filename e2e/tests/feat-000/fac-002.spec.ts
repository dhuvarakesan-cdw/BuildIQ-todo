import { expect, test } from '@playwright/test';
import type { APIResponse, Locator } from '@playwright/test';
import { healthCheck, openPreview, previewShell, readFocusIndicator } from '../../support/foundation-preview';
import { backendURL } from '../../support/preview-servers';

const tag = ['@FEAT-000', '@FAC-002', '@local-preview'];

test('The conditional custom shell runs without clinic records', { tag }, async ({ page }) => {
  const main = page.getByRole('main');
  const about = main.getByRole('region', { name: 'About this preview' });

  await test.step('Given the custom preview is applicable and starts without vendor credentials or live patient data', async () => {
    expect(previewShell.input).toMatchObject({
      customPreviewApplicable: true,
      vendorCredentials: false,
      livePatientData: false,
    });
  });

  await test.step('When a visitor opens the local appointment scheduling preview', async () => {
    await openPreview(page);
  });

  await test.step('Then the shell identifies the visitor as a sample visitor and explains it cannot book or change appointments', async () => {
    await expect(main.getByRole('heading', { name: previewShell.expected.heading, exact: true })).toBeVisible();
    await expect(main.getByText(`Viewing as: ${previewShell.expected.visitor}`, { exact: true })).toBeVisible();
    await expect(about.getByText(/cannot book or change appointments/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /\b(?:book|change|reschedule)\b/i }).or(
      page.getByRole('link', { name: /\b(?:book|change|reschedule)\b/i }),
    )).toHaveCount(previewShell.expected.bookingAvailable ? 1 : 0);
  });

  await test.step('And it does not give production access or claim vendor qualification', async () => {
    await expect(about.getByText(/cannot .*grant production access/i)).toBeVisible();
    await expect(about.getByText(/does not qualify a vendor/i)).toBeVisible();
    const productionAccess = /production|(?:sign|log)\s*in/i;
    await expect(page.getByRole('link', { name: productionAccess }).or(
      page.getByRole('button', { name: productionAccess }),
    )).toHaveCount(previewShell.expected.productionAccess ? 1 : 0);
  });
});

test('A keyboard visitor skips navigation and operates the theme control', { tag }, async ({ page }) => {
  const { tabOrderFromPageEntry, skipActivation, themeActivation, visibleFocus } = previewShell.expected.keyboard;
  const skipLink = page.getByRole('link', { name: tabOrderFromPageEntry[0], exact: true });
  const main = page.getByRole(skipActivation.focusedLandmark);
  const theme = page.getByRole('button', { name: themeActivation.focusAfter, exact: true });
  const focusResults: { name: string; visibleIndicator: boolean }[] = [];

  async function tabTo(control: Locator, name: string) {
    const before = await readFocusIndicator(control);
    await page.keyboard.press('Tab');
    await expect(control).toBeFocused();
    await expect(control).toBeInViewport();
    const after = await readFocusIndicator(control);
    focusResults.push({
      name,
      visibleIndicator: (after.hasOutline && after.outline !== before.outline)
        || (after.boxShadow !== 'none' && after.boxShadow !== before.boxShadow),
    });
  }

  await test.step('Given a visitor opens the local scheduling preview using only a keyboard', async () => {
    await openPreview(page);
    await expect(page.getByRole('heading', { name: previewShell.expected.heading, exact: true })).toBeVisible();
  });

  await test.step('When the visitor tabs to the skip link and activates it with Enter', async () => {
    await tabTo(skipLink, tabOrderFromPageEntry[0]);
    await page.keyboard.press(skipActivation.key);
  });

  await test.step('Then the link is visible while focused and activation moves focus to the main preview content', async () => {
    expect(focusResults).toEqual([{ name: tabOrderFromPageEntry[0], visibleIndicator: visibleFocus }]);
    await expect(main).toBeFocused();
  });

  await test.step('When the visitor reloads the preview and tabs through the sample navigation to Dark mode', async () => {
    await page.reload();
    const navigation = page.getByRole('navigation', { name: 'Sample navigation' });
    focusResults.length = 0;
    for (const [index, name] of tabOrderFromPageEntry.entries()) {
      const control = index === 0 ? skipLink : name === themeActivation.focusAfter ? theme
        : navigation.getByRole('link', { name, exact: true });
      await tabTo(control, name);
    }
  });

  await test.step('Then the controls receive focus in order with a visible focus indication', async () => {
    expect(focusResults).toEqual(tabOrderFromPageEntry.map(name => ({ name, visibleIndicator: visibleFocus })));
    await expect(theme).toBeFocused();
  });

  await test.step('When the visitor presses Space on Dark mode', async () => {
    await expect(main).toHaveCSS('color-scheme', themeActivation.themeBefore);
    await expect(theme).toHaveAttribute('aria-pressed', String(themeActivation.pressedBefore));
    await page.keyboard.press(themeActivation.key);
  });

  await test.step('Then the preview changes to dark mode and exposes the pressed state without losing focus', async () => {
    await expect(main).toHaveCSS('color-scheme', themeActivation.themeAfter);
    await expect(theme).toHaveAttribute('aria-pressed', String(themeActivation.pressedAfter));
    await expect(theme).toBeFocused();
  });
});

test('The local API reports its own health without contacting a vendor', { tag }, async ({ request }) => {
  let response: APIResponse;

  await test.step('Given the local preview API is running without vendor credentials or live patient data', async () => {
    expect(healthCheck.vendorDependency).toBe(false);
    expect(healthCheck.livePatientData).toBe(false);
  });

  await test.step('When a client sends a GET request to /api/health without a request body or credentials', async () => {
    response = await request.fetch(`${backendURL}${healthCheck.request.path}`, {
      method: healthCheck.request.method,
      headers: healthCheck.request.headers,
      maxRedirects: 0,
    });
  });

  await test.step('Then the API responds with HTTP 200 and a JSON status of ok', async () => {
    const { status, contentType, body } = healthCheck.expectedResponse;
    expect(response.status()).toBe(status);
    expect(response.headers()['content-type']?.split(';')[0].trim()).toBe(contentType);
    expect(await response.json()).toMatchObject(body);
  });

  await test.step('And the response reports only local process health, not vendor or release readiness', async () => {
    expect(await response.json()).toEqual(healthCheck.expectedResponse.body);
  });
});
