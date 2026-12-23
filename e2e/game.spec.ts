// End-to-end tests on a phone-sized screen. Run: npm run test:e2e
import { expect, test, type Page } from '@playwright/test';

/** Play once, skipping the first-run how-to slides. */
async function play(page: Page) {
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const skip = page.getByRole('button', { name: 'Skip' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

async function hold(page: Page, name: string) {
  const btn = page.getByRole('button', { name: new RegExp(`^${name}: hold to accept`) });
  await btn.hover();
  await page.mouse.down();
  await page.waitForTimeout(1400);
  await page.mouse.up();
}

async function setup(page: Page, names: string[], mode = 'Shy people') {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  for (const n of names) {
    await page.getByLabel('Name').fill(n);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.getByRole('button', { name: /Choose the room/ }).click();
  await page.getByRole('radio', { name: new RegExp(mode) }).click();
  await page.getByRole('button', { name: /Read the contract/ }).click();
  for (const n of names) await hold(page, n);
  await page.getByRole('button', { name: /Start the game/ }).click();
}

test('Kinyarwanda is the default language', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Tangira umukino' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'rw');
});

test('duplicate names are refused, accents and case ignored', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  await page.getByLabel('Name').fill('Aline');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Name').fill(' alíne ');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('already playing');
});

test('start is locked until every player accepts the contract', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  for (const n of ['Aline', 'Eric']) {
    await page.getByLabel('Name').fill(n);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.getByRole('button', { name: /Choose the room/ }).click();
  await page.getByRole('button', { name: /Read the contract/ }).click();
  await expect(page.getByRole('button', { name: /Start the game/ })).toHaveCount(0);
  await hold(page, 'Aline');
  await expect(page.getByRole('button', { name: /Start the game/ })).toHaveCount(0);
  await hold(page, 'Eric');
  await expect(page.getByRole('button', { name: /Start the game/ })).toBeVisible();
});

test('a full round: spin 4-7 s, eye contact, choose, card, done', async ({ page }) => {
  await setup(page, ['Aline', 'Eric', 'Keza']);
  await expect(page.getByText('Round 1')).toBeVisible();
  const t0 = Date.now();
  await page.getByRole('button', { name: /Spin/ }).click();
  await expect(page.getByText('Look at each other')).toBeVisible({ timeout: 9000 });
  const spun = Date.now() - t0;
  expect(spun).toBeGreaterThanOrEqual(3900);
  // During the eye-contact pause, truth/dare buttons must not show yet.
  await expect(page.getByRole('button', { name: 'Truth' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Truth' }).click({ timeout: 4000 });
  await expect(page.locator('article.card.truth')).toBeVisible();
  await page.getByRole('button', { name: /Done/ }).click();
  await expect(page.getByText('Round 2')).toBeVisible();
});

test('two players: the reverse turn has no spin', async ({ page }) => {
  await setup(page, ['Aline', 'Eric']);
  await page.getByRole('button', { name: /Spin/ }).click();
  await page.getByRole('button', { name: 'Dare' }).click({ timeout: 12000 });
  await page.getByRole('button', { name: /Done/ }).click();
  await expect(page.getByText('Now the other way round.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Next turn/ })).toBeVisible();
});

test('Safe Stop skips a card without shame', async ({ page }) => {
  await setup(page, ['Aline', 'Eric']);
  await page.getByRole('button', { name: /Spin/ }).click();
  await page.getByRole('button', { name: 'Truth' }).click({ timeout: 12000 });
  await page.locator('section').getByRole('button', { name: /Safe Stop/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Thank you for saying it');
  await page.getByRole('button', { name: 'Skip this card' }).click();
  await expect(page.getByRole('status')).toContainText('Card skipped');
  await expect(page.getByText('Round 2')).toBeVisible();
});

test('couples and spicy lock when children are present; spicy needs the age gate', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  for (const n of ['A', 'B']) {
    await page.getByLabel('Name').fill(n);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.getByRole('button', { name: /Choose the room/ }).click();
  await page.getByRole('radio', { name: /Spicy 18\+/ }).click();
  await expect(page.getByRole('dialog')).toContainText('cannot check ages');
  await expect(page.getByRole('button', { name: 'Unlock Spicy' })).toBeDisabled();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByLabel('Children are here').check();
  await expect(page.getByRole('radio', { name: /Couples/ })).toBeDisabled();
  await expect(page.getByRole('radio', { name: /Spicy/ })).toBeDisabled();
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1000);
  await page.reload();
  await page.waitForTimeout(500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Tangira umukino' })).toBeVisible();
});

test('two players are asked "Are you a couple?"; yes picks Couples', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  for (const n of ['Aline', 'Eric']) {
    await page.getByLabel('Name').fill(n);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.getByRole('button', { name: /Choose the room/ }).click();
  await expect(page.getByText('Are you a couple?')).toBeVisible();
  await page.getByRole('button', { name: /Yes, we are/ }).click();
  await expect(page.getByRole('radio', { name: /Couples/ })).toBeChecked();
  await expect(page.getByText('Are you a couple?')).toHaveCount(0);
});

/** Play dares until a touch card asks "is this okay?". Returns false if none came up. */
async function reachConsent(page: Page): Promise<boolean> {
  const consent = page.getByRole('heading', { name: /is this okay\?/ });
  for (let i = 0; i < 25; i++) {
    const spin = page.getByRole('button', { name: /Spin/ });
    const next = page.getByRole('button', { name: /Next turn/ });
    if (await spin.isVisible().catch(() => false)) await spin.click();
    else if (await next.isVisible().catch(() => false)) await next.click();
    await page.getByRole('button', { name: 'Dare' }).click({ timeout: 12000 });
    await expect(page.locator('article.card')).toBeVisible();
    if (await consent.isVisible().catch(() => false)) return true;
    await page.getByRole('button', { name: /Done/ }).click();
  }
  return false;
}

test('touch cards ask "is this okay?"; Skip swaps in a card without touch', async ({ page }) => {
  test.setTimeout(240_000);
  await setup(page, ['Aline', 'Eric'], 'Couples');
  expect(await reachConsent(page)).toBe(true);
  await expect(page.getByLabel('Involves touch')).toBeVisible();
  await expect(page.getByRole('button', { name: /Done/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await expect(page.getByRole('heading', { name: /is this okay\?/ })).toHaveCount(0);
  await expect(page.locator('article.card')).toBeVisible();
  await expect(page.getByLabel('Involves touch')).toHaveCount(0);
});

test('touch cards: Yes shows the card with Done', async ({ page }) => {
  test.setTimeout(240_000);
  await setup(page, ['Aline', 'Eric'], 'Couples');
  expect(await reachConsent(page)).toBe(true);
  await page.getByRole('button', { name: 'Yes', exact: true }).click();
  await expect(page.getByRole('button', { name: /Done/ })).toBeVisible();
  await expect(page.getByLabel('Involves touch')).toBeVisible();
});

/** Every button, link and form field has an accessible name; images have alt text. */
async function expectNamed(page: Page) {
  const problems = await page.evaluate(() => {
    const bad: string[] = [];
    const named = (el: Element) => {
      const aria = el.getAttribute('aria-label')?.trim();
      const by = el.getAttribute('aria-labelledby');
      const byText = by ? by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join('').trim() : '';
      const text = (el as HTMLElement).innerText?.trim();
      const input = el as HTMLInputElement;
      const label = input.labels ? Array.from(input.labels).map((l) => l.textContent ?? '').join('').trim() : '';
      return Boolean(aria || byText || text || label || el.getAttribute('title'));
    };
    document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea').forEach((el) => {
      if (!named(el)) bad.push(el.outerHTML.slice(0, 80));
    });
    document.querySelectorAll('img').forEach((img) => {
      if (!img.hasAttribute('alt')) bad.push(img.outerHTML.slice(0, 80));
    });
    if (!document.documentElement.lang) bad.push('html has no lang');
    return bad;
  });
  expect(problems).toEqual([]);
}

test('accessibility: every control is named on each screen', async ({ page }) => {
  await page.goto('./');
  await expectNamed(page);
  await page.getByRole('button', { name: 'English' }).click();
  await play(page);
  await expectNamed(page);
  for (const n of ['Aline', 'Eric', 'Keza']) {
    await page.getByLabel('Name').fill(n);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await page.getByRole('button', { name: /Choose the room/ }).click();
  await expectNamed(page);
  await page.getByRole('button', { name: /Read the contract/ }).click();
  await expectNamed(page);
  for (const n of ['Aline', 'Eric', 'Keza']) await hold(page, n);
  await page.getByRole('button', { name: /Start the game/ }).click();
  await expectNamed(page);
  await page.getByRole('button', { name: /Spin/ }).click();
  await page.getByRole('button', { name: 'Truth' }).click({ timeout: 12000 });
  await expectNamed(page);
});

test('accessibility: large text setting enlarges the card text', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'English' }).click();
  const html = page.locator('html');
  const before = await html.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await page.getByRole('button', { name: /Settings/ }).click();
  await page.getByLabel(/Larger text/).check();
  const after = await html.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(after).toBeGreaterThan(before);
});

/** Spin and wait for the Truth / Dare / Challenge choice. */
async function toChoice(page: Page) {
  await page.locator('main.game .btn.primary.huge').click();
  await expect(page.locator('.btn.challenge')).toBeVisible({ timeout: 15_000 });
}

/** Accept the consent step when the challenge has one. */
async function acceptChallenge(page: Page) {
  const consent = page.locator('.challenge-play .consent .btn.primary');
  if (await consent.isVisible()) await consent.click();
}

test('challenge: start and pause the clock, finish, next round', async ({ page }) => {
  await setup(page, ['Aline', 'Eric']);
  await toChoice(page);
  await page.locator('.btn.challenge').click();
  await acceptChallenge(page);
  const clock = page.locator('.challenge-clock');
  const before = await clock.innerText();
  await clock.click();
  await page.waitForTimeout(2300);
  await clock.click();
  await expect(clock).toContainText('Start');
  expect(await clock.innerText()).not.toBe(before);
  await page.locator('.challenge-play .stack .row .btn').first().click();
  await page.getByRole('button', { name: /Next round/ }).click();
  await expect(page.getByText('Round 2')).toBeVisible();
});

test('challenge: a missing prop is never asked for again', async ({ page }) => {
  test.setTimeout(60_000);
  await setup(page, ['Aline', 'Eric']);
  await toChoice(page);
  await page.locator('.btn.challenge').click();
  const missing = new Set<string>();
  for (let i = 0; i < 25; i++) {
    await acceptChallenge(page);
    const props = page.locator('.challenge-props');
    const listed = (await props.count()) ? (await props.innerText()).replace('You need:', '').split(',').map((s) => s.trim()) : [];
    for (const p of listed) expect(missing.has(p), `asked again for ${p}`).toBe(false);
    listed.forEach((p) => missing.add(p));
    await page.getByRole('button', { name: /We don't have this|Another challenge/ }).click();
  }
  await expect(page.locator('.challenge-title')).toBeVisible();
});

test('challenge: steps are shown, then fold when the clock starts', async ({ page }) => {
  await setup(page, ['Aline', 'Eric']);
  await toChoice(page);
  await page.locator('.btn.challenge').click();
  await acceptChallenge(page);
  const steps = page.locator('.challenge-steps li');
  await expect(steps.first()).toBeVisible();
  expect(await steps.count()).toBeGreaterThanOrEqual(3);
  await page.locator('.challenge-clock').click();
  await expect(steps.first()).toBeHidden();
  await page.locator('.challenge-steps summary').click();
  await expect(steps.first()).toBeVisible();
});
