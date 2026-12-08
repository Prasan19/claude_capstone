import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ACCOMMODATIONS, NO_RESULT_SELECTION,
} from '../../src/data/accommodations.js';

const DATA_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/data/accommodations.js');

// ---- helpers -------------------------------------------------------------

// Independent oracle: types OR, amenities AND, groups AND.
function expectedNames({ amenities = [], propertyTypes = [] }) {
  return ACCOMMODATIONS.filter((a) =>
    (propertyTypes.length === 0 || propertyTypes.includes(a.propertyType))
    && amenities.every((x) => a.amenities.includes(x))).map((a) => a.name);
}

const LABELS = { wifi: 'Free Wi-Fi', breakfast: 'Breakfast Included', hotel: 'Hotel', villa: 'Villa' };
const checkbox = (page, id) => page.getByRole('checkbox', { name: LABELS[id] });
const resetButton = (page) => page.getByRole('button', { name: /reset/i });
const cards = (page) => page.locator('#results-list > li');
const cardNames = (page) => page.locator('#results-list .result-name').allTextContents();

async function select(page, ids) {
  for (const id of ids) await checkbox(page, id).check();
}

function selectionFrom(ids) {
  return {
    amenities: ids.filter((i) => ['wifi', 'breakfast'].includes(i)),
    propertyTypes: ids.filter((i) => ['hotel', 'villa'].includes(i)),
  };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(cards(page).first()).toBeVisible();
});

// ---- tests ---------------------------------------------------------------

test('E2E-01 page shows results with name, type, amenities and filters together', async ({ page }) => {
  await expect(cards(page)).toHaveCount(ACCOMMODATIONS.length);
  const first = cards(page).first();
  await expect(first.locator('.result-name')).not.toBeEmpty();
  await expect(first.locator('.result-type')).toContainText('Property type:');
  await expect(first.locator('.result-amenities')).toContainText('Amenities:');
  const types = await page.locator('.result-type').allTextContents();
  expect(types.some((t) => t.includes('Hotel'))).toBe(true);
  expect(types.some((t) => t.includes('Villa'))).toBe(true);
  await expect(page.locator('#filter-area')).toBeVisible();
});

test('E2E-02 Amenities group has both options; both groups share one filter area', async ({ page }) => {
  const group = page.getByRole('group', { name: 'Amenities' });
  await expect(group.getByRole('checkbox', { name: 'Free Wi-Fi' })).toBeVisible();
  await expect(group.getByRole('checkbox', { name: 'Breakfast Included' })).toBeVisible();
  const area = page.locator('#filter-area');
  await expect(area.getByRole('group', { name: 'Amenities' })).toBeVisible();
  await expect(area.getByRole('group', { name: 'Property Type' })).toBeVisible();
});

test('E2E-03 Property Type group has Hotel and Villa', async ({ page }) => {
  const group = page.getByRole('group', { name: 'Property Type' });
  await expect(group.getByRole('checkbox')).toHaveCount(2);
  await expect(group.getByRole('checkbox', { name: 'Hotel' })).toBeVisible();
  await expect(group.getByRole('checkbox', { name: 'Villa' })).toBeVisible();
});

test('E2E-04 select amenity and type together; deselect individually', async ({ page }) => {
  await select(page, ['wifi', 'hotel']);
  await expect(checkbox(page, 'wifi')).toBeChecked();
  await expect(checkbox(page, 'hotel')).toBeChecked();
  await checkbox(page, 'wifi').uncheck();
  await expect(checkbox(page, 'wifi')).not.toBeChecked();
  await expect(checkbox(page, 'hotel')).toBeChecked();
  await checkbox(page, 'hotel').uncheck();
  await expect(cards(page)).toHaveCount(ACCOMMODATIONS.length);
});

test('E2E-05 D-02 examples match the independent oracle', async ({ page }) => {
  const cases = [['wifi', 'breakfast'], ['hotel', 'villa'], ['wifi', 'villa']];
  for (const ids of cases) {
    await resetButton(page).click();
    await select(page, ids);
    const expected = expectedNames(selectionFrom(ids));
    await expect(cards(page)).toHaveCount(expected.length);
    expect(await cardNames(page)).toEqual(expected);
  }
  // Amenities AND: Wi-Fi + Breakfast must not include single-amenity records.
  await resetButton(page).click();
  await select(page, ['wifi', 'breakfast']);
  for (const text of await page.locator('.result-amenities').allTextContents()) {
    expect(text).toContain('Free Wi-Fi');
    expect(text).toContain('Breakfast Included');
  }
  // Wi-Fi + Villa: only villas.
  await resetButton(page).click();
  await select(page, ['wifi', 'villa']);
  for (const text of await page.locator('.result-type').allTextContents()) expect(text).toContain('Villa');
});

test('E2E-06 no-result selection shows the empty state and keeps reset available', async ({ page }) => {
  const ids = [...NO_RESULT_SELECTION.amenities, ...NO_RESULT_SELECTION.propertyTypes];
  await select(page, ids);
  await expect(cards(page)).toHaveCount(0);
  await expect(page.locator('#empty-state')).toBeVisible();
  await expect(page.locator('#empty-state')).toContainText('No accommodations match');
  await expect(resetButton(page)).toBeVisible();
  await expect(resetButton(page)).toBeEnabled();
});

test('E2E-07 reset clears filters, restores the list and keeps focus on reset', async ({ page }) => {
  const initial = await cardNames(page);
  await select(page, ['wifi', 'villa']);
  await resetButton(page).click();
  for (const id of ['wifi', 'breakfast', 'hotel', 'villa']) await expect(checkbox(page, id)).not.toBeChecked();
  expect(await cardNames(page)).toEqual(initial);
  await expect(resetButton(page)).toBeFocused();
  await expect(page.locator('#empty-state')).toBeHidden();
});

test('E2E-08 checked boxes always equal the applied results', async ({ page }) => {
  const verify = async () => {
    const ids = [];
    for (const id of Object.keys(LABELS)) if (await checkbox(page, id).isChecked()) ids.push(id);
    expect(await cardNames(page)).toEqual(expectedNames(selectionFrom(ids)));
  };
  await verify();
  await checkbox(page, 'wifi').check(); await verify();
  await checkbox(page, 'villa').check(); await verify();
  await checkbox(page, 'breakfast').check(); await verify();
  await checkbox(page, 'wifi').uncheck(); await verify();
  await resetButton(page).click(); await verify();
  await select(page, [...NO_RESULT_SELECTION.amenities, ...NO_RESULT_SELECTION.propertyTypes]); await verify();
  await resetButton(page).click(); await verify();
});

test('E2E-09 keyboard only: Tab order, Space toggles, reset by keyboard', async ({ page }) => {
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  const order = ['wifi', 'breakfast', 'hotel', 'villa'];
  for (const id of order) {
    await page.keyboard.press('Tab');
    await expect(checkbox(page, id)).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(resetButton(page)).toBeFocused();
  // Go back to Wi-Fi and toggle with Space; focus must persist across re-render.
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('Shift+Tab');
  await expect(checkbox(page, 'wifi')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(checkbox(page, 'wifi')).toBeChecked();
  await expect(checkbox(page, 'wifi')).toBeFocused();
  await expect(cards(page)).toHaveCount(expectedNames({ amenities: ['wifi'] }).length);
  // Reset via Enter, then via Space.
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('Tab');
  await expect(resetButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(checkbox(page, 'wifi')).not.toBeChecked();
  await expect(resetButton(page)).toBeFocused();
  await checkbox(page, 'breakfast').check();
  await resetButton(page).focus();
  await page.keyboard.press('Space');
  await expect(checkbox(page, 'breakfast')).not.toBeChecked();
  // No trap: Tab leaves the controls.
  await page.keyboard.press('Tab');
  await expect(resetButton(page)).not.toBeFocused();
});

test('E2E-10 polite live region announces count, empty message and full count', async ({ page }) => {
  const status = page.locator('#status');
  await expect(status).toHaveAttribute('aria-live', 'polite');
  await expect(status).toHaveText(`${ACCOMMODATIONS.length} accommodations found`);
  await checkbox(page, 'wifi').check();
  await expect(status).toHaveText(`${expectedNames({ amenities: ['wifi'] }).length} accommodations found`);
  await select(page, ['breakfast', 'villa']);
  await expect(status).toHaveText(/No accommodations match/);
  await resetButton(page).click();
  await expect(status).toHaveText(`${ACCOMMODATIONS.length} accommodations found`);
});

test('E2E-11 320 px: no horizontal scroll; touch targets at least 44x44', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(overflow).toBe(true);
  const rows = page.locator('.filter-option');
  const n = await rows.count();
  expect(n).toBe(4);
  for (let i = 0; i < n; i += 1) {
    const box = await rows.nth(i).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  const rb = await resetButton(page).boundingBox();
  expect(rb.width).toBeGreaterThanOrEqual(44);
  expect(rb.height).toBeGreaterThanOrEqual(44);
  // Still no overflow with filters applied.
  await select(page, ['wifi', 'breakfast']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('E2E-12 results update within 200 ms of a toggle', async ({ page }) => {
  // Threshold 200 ms (NFR-01, human-accepted). Measured inside the page around the event.
  const elapsed = await page.evaluate(() => {
    const box = document.querySelector('input[value="wifi"]');
    const t0 = performance.now();
    box.click();
    const count = document.querySelectorAll('#results-list > li').length;
    return { ms: performance.now() - t0, count };
  });
  expect(elapsed.ms).toBeLessThan(200);
  expect(elapsed.count).toBe(expectedNames({ amenities: ['wifi'] }).length);
});

test('E2E-13 no console errors, no inline script/style, markup in data is text', async ({ page }) => {
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  await page.goto('/');
  await select(page, ['wifi', 'villa']);
  await resetButton(page).click();
  expect(problems).toEqual([]);

  const html = await (await page.request.get('/')).text();
  expect(html).not.toMatch(/\sstyle\s*=/i);
  expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
  expect(html).not.toMatch(/\son\w+\s*=/i);

  // Markup in a record name must render as text, not as an element.
  const src = fs.readFileSync(DATA_FILE, 'utf8').replace('Harbor View Hotel', '<img src=x onerror=window.__xss=1>');
  await page.route('**/data/accommodations.js', (r) => r.fulfill({ contentType: 'text/javascript', body: src }));
  await page.goto('/');
  await expect(page.locator('#results-list .result-name').first()).toHaveText('<img src=x onerror=window.__xss=1>');
  expect(await page.locator('#results-list img').count()).toBe(0);
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
});

test('E2E-14 selected state perceivable without color; groups and regions are named', async ({ page }) => {
  const label = page.locator('.filter-option', { has: checkbox(page, 'wifi') });
  const style = () => label.evaluate((el) => {
    const s = getComputedStyle(el);
    return { border: s.borderTopWidth, weight: s.fontWeight };
  });
  const before = await style();
  await checkbox(page, 'wifi').check();
  await expect(checkbox(page, 'wifi')).toBeChecked();
  const after = await style();
  // Non-color cues: thicker border and bolder text (documented in styles.css).
  expect(parseFloat(after.border)).toBeGreaterThan(parseFloat(before.border));
  expect(Number(after.weight)).toBeGreaterThan(Number(before.weight));
  await expect(page.getByRole('group', { name: 'Amenities' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Property Type' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Search results' })).toBeVisible();
  // Focus indicator is present and not removed.
  await checkbox(page, 'breakfast').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const outline = await checkbox(page, 'breakfast').evaluate((el) => {
    const s = getComputedStyle(el.closest('label'));
    return { w: parseFloat(s.outlineWidth), style: s.outlineStyle };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.w).toBeGreaterThanOrEqual(2);
});

test('E2E-15 invalid data shows a generic message and no stack trace', async ({ page }) => {
  const bad = `export const AMENITY_OPTIONS = [];
export const PROPERTY_TYPE_OPTIONS = [];
export const ACCOMMODATIONS = 'not an array';
export const NO_RESULT_SELECTION = {};`;
  const logs = [];
  page.on('console', (m) => logs.push(m.text()));
  await page.route('**/data/accommodations.js', (r) => r.fulfill({ contentType: 'text/javascript', body: bad }));
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText('Unable to display accommodations');
  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toMatch(/\bat\s+\S+\s*\(|Error:|\.js:\d+/);
  expect(logs.some((l) => l.includes('failed validation'))).toBe(true);
});

test('E2E-15b missing page element shows a generic message only', async ({ page }) => {
  const html = fs.readFileSync(path.resolve(path.dirname(DATA_FILE), '../index.html'), 'utf8')
    .replace('id="results-list"', 'id="renamed-list"');
  const logs = [];
  page.on('console', (m) => logs.push(m.text()));
  await page.route('**/', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText('Unable to display accommodations');
  expect(logs.some((l) => l.includes('Missing page elements'))).toBe(true);
});
