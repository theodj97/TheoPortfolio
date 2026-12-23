import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dictionaries, localePath, locales } from '../../src/i18n';

const problems = (page: Page) => {
  const found: string[] = [];
  page.on('pageerror', (e) => found.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') found.push(m.text());
  });
  return found;
};

/** Real wheel scrolling, so Lenis and the scrubbed scenes run as they do for a reader. */
async function scrollThrough(page: Page) {
  await page.mouse.move(600, 400);
  for (let i = 0; i < 400; i++) {
    await page.mouse.wheel(0, 1400);
    await page.waitForTimeout(25);
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 4)) return;
  }
  throw new Error('never reached the end of the page');
}

const ready = (page: Page) =>
  page.waitForFunction(() => !document.documentElement.classList.contains('intro'), null, { timeout: 10_000 });

for (const locale of locales) {
  test(`${locale}: the whole story scrolls without errors`, async ({ page }) => {
    const found = problems(page);
    await page.goto(localePath(locale));
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page).toHaveTitle(dictionaries[locale].meta.title);
    await scrollThrough(page);
    await expect(page.getByRole('link', { name: 'theodj97@gmail.com' })).toBeInViewport();
    expect(found).toEqual([]);
  });
}

for (const [width, height] of [[360, 600], [390, 664], [390, 844], [820, 1180], [1024, 600], [1280, 620], [1920, 1080]] as const) {
  test(`nothing overflows or is cut at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const locale of locales) {
      await page.goto(localePath(locale));
      await ready(page);
      const result = await page.evaluate(() => {
        const cut: string[] = [];
        for (const sheet of document.querySelectorAll<HTMLElement>('html.motion [data-sticky]')) {
          // A pinned sheet clips whatever does not fit, so its content must fit.
          if (sheet.scrollHeight > sheet.clientHeight + 1) {
            cut.push(`${sheet.closest<HTMLElement>('[data-scene]')!.dataset.scene}: ${sheet.scrollHeight} in ${sheet.clientHeight}`);
          }
        }
        return { cut, sideways: document.documentElement.scrollWidth - innerWidth };
      });
      expect(result, locale).toEqual({ cut: [], sideways: 0 });
    }
  });
}

test('changing language keeps the reader in the same scene without reloading', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.evaluate(() => {
    (window as unknown as { sameVisit: boolean }).sameVisit = true;
    const scene = document.querySelector<HTMLElement>('[data-scene="limits"]')!;
    scrollTo(0, scene.getBoundingClientRect().top + scrollY + 40);
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector<HTMLElement>('[data-lang-link][hreflang="fr"]')!.click());
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.waitForTimeout(700);
  const state = await page.evaluate(() => ({
    sameVisit: (window as unknown as { sameVisit?: boolean }).sameVisit,
    offset: Math.round(document.querySelector('[data-scene="limits"]')!.getBoundingClientRect().top),
    motion: document.documentElement.classList.contains('motion'),
    canvases: document.querySelectorAll('canvas').length,
  }));
  expect(state).toMatchObject({ sameVisit: true, motion: true, canvases: 1 });
  expect(Math.abs(state.offset + 40)).toBeLessThan(12);
});

test('the menu takes the reader to each part', async ({ page }) => {
  await page.goto('/es/');
  await ready(page);
  const top = (id: string) => page.evaluate((i) => Math.abs(document.getElementById(i)!.getBoundingClientRect().top), id);
  for (const id of ['experience', 'agents'] as const) {
    // The menu hides on the way down; focusing it brings it back.
    const link = page.getByRole('link', { name: dictionaries.es.nav[id], exact: true });
    await link.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => top(id), { timeout: 8000 }).toBeLessThan(4);
  }
});

test('review lines and eval blocks wait for the message', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const at = (scene: string, vh: number) =>
    page.evaluate(([s, v]) => {
      scrollTo(0, document.querySelector(`[data-scene="${s}"]`)!.getBoundingClientRect().top + scrollY + innerHeight * (v as number));
    }, [scene, vh] as const);

  await at('evals', -0.6);
  await page.waitForTimeout(900);
  const lit = () => page.evaluate(() =>
    [...document.querySelectorAll('[data-dot]')].filter((d) => d.getBoundingClientRect().width > 2).length);
  expect(await lit()).toBe(0);
  await at('evals', 0.8);
  await expect.poll(lit).toBe(60);
});

test('the message answers when poked, by mouse and by keyboard', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await scrollThrough(page);
  const { replies, poke } = dictionaries.en.contact;
  const button = page.getByRole('button', { name: poke });
  await expect(page.getByRole('status')).toHaveText(replies[0]!);
  await page.waitForTimeout(600);
  await button.click();
  await expect(page.getByRole('status')).toHaveText(replies[1]!);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText(replies[2]!);
});

test('jobs open and close from the keyboard', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const summary = page.locator('summary').nth(1);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('details').nth(1)).toHaveAttribute('open', '');
  await expect(page.locator('details').nth(0)).not.toHaveAttribute('open');
});

test.describe('without motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('every text is visible, no 3D is loaded and there are no accessibility violations', async ({ page }) => {
    const found = problems(page);
    const scripts: string[] = [];
    page.on('request', (r) => scripts.push(r.url()));
    for (const locale of locales) {
      await page.goto(localePath(locale));
      await expect(page.locator('html')).not.toHaveClass(/motion/);
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main p, main li, main h1, main h2, main h3, main h4, main td, main figcaption')]
          .filter((el) => !el.closest('details:not([open])') && !el.closest('.sr-only') && !el.matches('.hint'))
          .filter((el) => el.textContent?.trim() && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((el) => el.textContent!.trim().slice(0, 40)),
      );
      expect(hidden, locale).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`), locale).toEqual([]);
    }
    expect(scripts.filter((u) => /stage/.test(u))).toEqual([]);
    expect(found).toEqual([]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the story can still be read', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.getByText(dictionaries.es.prompt.statement)).toBeVisible();
    await expect(page.getByText(dictionaries.es.talk.beats[1]!.text)).toBeVisible();
  });
});
