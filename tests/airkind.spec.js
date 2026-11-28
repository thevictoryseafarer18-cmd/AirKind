import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const nav = (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true });
const close = page => page.getByRole('button', { name: 'Close dialog' }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Breathe better. Live lighter.' })).toBeVisible();
});

test('dashboard checkmarks, honest impact explanation, and persistence', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'DEMO DATA' })).toBeVisible();
  const complete = page.getByRole('button', { name: 'Complete: Let the metro do the moving.' });
  await complete.click();
  await expect(page.getByRole('button', { name: 'Undo: Let the metro do the moving.' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'See impact calculations' }).click();
  await expect(page.getByRole('dialog')).toContainText('Small steps. Honest numbers.');
  await expect(page.getByRole('dialog')).toContainText('Checked steps are self-reported');
  await expect(page.getByRole('dialog')).toContainText('0.17');
  await close(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Undo: Let the metro do the moving.' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Let the metro do the moving.', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Do not replace the trip with strenuous outdoor cycling');
  await expect(page.getByRole('dialog').getByRole('link', { name: /EPA/ })).toHaveAttribute('target', '_blank');
});

test('household preferences change location, transport, budget, and the plan', async ({ page }) => {
  await page.getByRole('button', { name: 'Personalize my day' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('What should we call you?').fill('Sam');
  await dialog.getByLabel('Your everyday location').selectOption('bengaluru');
  await dialog.getByRole('button', { name: 'Just me', exact: true }).click();
  await dialog.getByRole('button', { name: 'Public transit', exact: true }).click();
  await dialog.getByRole('button', { name: 'Open to small upgrades' }).click();
  await dialog.getByLabel('We already have a HEPA air purifier.').check();
  await dialog.getByRole('button', { name: 'Make it my kind of day' }).click();
  await expect(page.getByRole('heading', { name: 'A little plan. A better everyday.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Give your purifier a little space.' })).toBeVisible();
  await nav(page, 'Overview').click();
  await expect(page.locator('.aqi-number')).toContainText('82');
  await expect(page.locator('.footprint-stat .metric-value')).toContainText('0.0');
  await page.reload();
  await expect(page.getByRole('button', { name: /Sam’s space/ })).toBeVisible();
});

test('city search updates the scenario and uses the right AQI standard', async ({ page }) => {
  await page.getByRole('button', { name: 'New Delhi, IN', exact: true }).click();
  await page.getByLabel('Search supported cities').fill('London');
  await page.getByRole('button', { name: 'London United Kingdom' }).click();
  await expect(page.locator('.aqi-number')).toContainText('42');
  await expect(page.locator('.status-pill')).toHaveText('Good');
  await expect(page.getByRole('button', { name: 'US AQI', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Let the Tube do the moving.' })).toBeVisible();
});

test('assistant gives contextual guided advice and escalates urgent symptoms', async ({ page }) => {
  await nav(page, 'Air assistant').click();
  await expect(page.getByRole('button', { name: 'Guided preview' })).toBeVisible();
  await page.getByRole('button', { name: 'Make my home a little healthier' }).click();
  await expect(page.locator('.message-row.assistant')).toHaveCount(1);
  await expect(page.locator('.message-row.assistant')).toContainText('no-cost');
  await expect(page.locator('.message-row.assistant')).toContainText('carbon monoxide');
  await page.getByLabel('Message Airkind').fill('I have chest pain and cannot breathe');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('.message-row.assistant')).toHaveCount(2);
  await expect(page.locator('.message-row.assistant').last()).toContainText('urgent medical help');
  await expect(page.locator('.message-row.assistant').last()).toContainText('112');
  await page.getByRole('button', { name: 'A fresh conversation' }).click();
  await expect(page.locator('.message-row')).toHaveCount(0);
});

test('guide bookmarks, category filters, and search work', async ({ page }) => {
  await nav(page, 'Tips & guides').click();
  await expect(page.locator('.guide-card')).toHaveCount(6);
  await page.getByRole('button', { name: 'Save: One room. A little more breathing room.' }).click();
  await page.getByRole('button', { name: 'Your saved guides 1' }).click();
  await expect(page.locator('.guide-card')).toHaveCount(1);
  await page.getByRole('heading', { name: 'One room. A little more breathing room.' }).click();
  await expect(page.getByRole('dialog')).toContainText('ventilation remain safe');
  await expect(page.getByRole('button', { name: 'Saved to your collection' })).toBeVisible();
  await close(page);
  await page.getByRole('button', { name: 'Explore the guidebook 6' }).click();
  await page.getByRole('button', { name: 'On the move', exact: true }).click();
  await expect(page.locator('.guide-card')).toHaveCount(2);
  await page.getByLabel('Search guides').fill('zzzzzz');
  await expect(page.getByRole('heading', { name: 'Let’s look a little differently.' })).toBeVisible();
  await page.getByRole('button', { name: 'Explore the guidebook', exact: true }).click();
  await expect(page.locator('.guide-card')).toHaveCount(6);
});

test('community pledges and custom ideas are explicitly private', async ({ page }) => {
  await nav(page, 'Community').click();
  await expect(page.locator('.community-preview-note')).toContainText('nothing is published');
  await page.getByRole('button', { name: 'I’ll give this a try' }).first().click();
  await page.getByRole('button', { name: 'My pledges (1)' }).click();
  await expect(page.locator('.initiative-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Start a little idea' }).click();
  await page.getByLabel('Give your idea a name').fill('Shared grocery run');
  await page.getByLabel('A little more detail').fill('Coordinate errands with a neighbor I know.');
  await page.getByRole('button', { name: 'Save my local idea' }).click();
  await page.getByRole('button', { name: 'All ideas', exact: true }).click();
  await expect(page.locator('.initiative-card')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Shared grocery run' })).toBeVisible();
  await expect(page.locator('.initiative-card').last()).toContainText('Your private idea');
});

test('custom steps, time filters, and downloadable plans work', async ({ page }) => {
  await nav(page, 'My daily plan').click();
  await page.getByRole('button', { name: 'Add a little step' }).click();
  await page.getByLabel('What’s your little step?').fill('Check our filter');
  await page.getByLabel('When does it fit?').selectOption('Evening');
  await page.getByRole('button', { name: 'Add my little step' }).click();
  await expect(page.locator('.plan-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Evening', exact: true }).click();
  await expect(page.locator('.plan-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Complete: Check our filter' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Take my plan with me' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^airkind-plan-.*\.txt$/);
  const content = await readFile(await download.path(), 'utf8');
  expect(content).toContain('[x] EVENING · Check our filter');
  expect(content).toContain('ILLUSTRATIVE DEMO DATA');
  expect(content).toContain('planning assumptions');
});

test('current model estimates use US AQI; request failures do not fabricate data', async ({ page }) => {
  await page.route('**/api/air?city=delhi', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ aqi: 86, pm25: 25, scale: 'US AQI', isLive: true, source: 'Open-Meteo / CAMS model estimate', sourceTime: '2026-11-25T12:00', updatedAt: '2026-11-25T06:30:00Z', timezone: 'Asia/Kolkata' }) }));
  await page.getByRole('button', { name: 'DEMO DATA' }).click();
  await page.getByRole('button', { name: 'Get current air estimate' }).click();
  await expect(page.getByRole('dialog')).toContainText('A current model estimate, not a street sensor.');
  await expect(page.locator('.air-detail-reading>span')).toHaveText('86');
  await expect(page.getByRole('dialog')).toContainText('US AQI');
  await page.route('**/api/air?city=delhi', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'The current air estimate could not be loaded. Your existing snapshot has not changed.' }) }));
  await page.getByRole('button', { name: 'Refresh current estimate' }).click();
  await expect(page.getByRole('status')).toContainText('has not changed');
  await expect(page.locator('.air-detail-reading>span')).toHaveText('86');
  await page.getByRole('button', { name: 'Back to demo' }).click();
  await expect(page.locator('.air-detail-reading>span')).toHaveText('328');
});

test('dialogs trap focus, close on Escape, and restore the trigger', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'New Delhi, IN', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('dialog').getByRole('button').last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('mobile navigation and pages stay within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.sidebar')).not.toHaveClass(/mobile-open/);
  const sidebarBox = await page.locator('.sidebar').boundingBox();
  expect(sidebarBox.x + sidebarBox.width).toBeLessThanOrEqual(1);
  for (const name of ['Air assistant', 'My daily plan', 'Tips & guides', 'Community', 'Overview']) {
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    await expect(page.locator('.sidebar')).toHaveClass(/mobile-open/);
    await nav(page, name).click();
    await expect(page.locator('.sidebar')).not.toHaveClass(/mobile-open/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'Personalize my day' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await close(page);
});

test('API validates inputs and clearly identifies guided responses', async ({ request }) => {
  const invalid = await request.post('/api/chat', { data: { messages: [] } });
  expect(invalid.status()).toBe(400);
  const response = await request.post('/api/chat', { data: { messages: [{ role: 'user', content: 'What does the AQI mean?' }], profile: { cityId: 'delhi' } } });
  const body = await response.json();
  expect(response.status()).toBe(200);
  expect(body.mode).toBe('guided');
  expect(body.text).toContain('not a live reading or forecast');
  const invalidCity = await request.get('/api/air?city=unknown');
  expect(invalidCity.status()).toBe(400);
});
