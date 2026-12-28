// Сравнение внешнего вида двух версий сайта: «до» и «после» правок.
//   SITE_ROOT=/путь/к/старой/копии npm run visual:baseline
//   npm run visual:compare
import { test, expect } from '@playwright/test';
import { pages } from './site.mjs';

const SIZES = [
  { width: 1440, height: 900 },
  { width: 820, height: 1000 },
  { width: 390, height: 844 },
];

/** Замораживаем время и случайность, чтобы картинка не зависела от момента съёмки. */
async function open(page, url) {
  await page.clock.install({ time: new Date('2026-12-22T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-22T10:00:01Z'));
  await page.addInitScript(() => {
    let seed = 1;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.clock.runFor(3000);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

/** Крутим «часы» страницы и ждём, пока догрузятся и пересчитаются картинки. */
async function settle(page) {
  for (let i = 0; i < 3; i++) {
    await page.clock.runFor(2000);
    await page.waitForTimeout(150);
  }
}

/** Отпечаток вычисленных стилей: ловит изменения, которых не видно на снимке. */
function styles(page) {
  return page.evaluate(() => {
    for (const a of document.getAnimations()) {
      try { a.finish(); } catch { a.cancel(); }
    }
    const clean = (v) => v.replace(/url\("([^"]*)"\)/g, (_, u) =>
      `url(${u.startsWith('blob:') ? 'blob' : u.split(/[?#]/)[0].split('/').pop()})`);
    const digest = (s) => {
      let h = 5381;
      for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
      return h.toString(36);
    };
    const dump = (el, pseudo) => {
      const s = getComputedStyle(el, pseudo);
      if (pseudo && (s.content === 'none' || s.content === 'normal')) return '';
      let t = '';
      for (const p of s) if (!p.startsWith('--')) t += `${p}:${s.getPropertyValue(p)};`;
      return digest(clean(t));
    };
    return [...document.body.querySelectorAll('*')]
      .filter((el) => !['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName))
      .map((el) => [el.tagName.toLowerCase(), dump(el), dump(el, '::before'), dump(el, '::after')].join(' '))
      .join('\n');
  });
}

/** Ждём, пока отпечаток повторится: шрифты и картинки могли ещё догружаться. */
async function stableStyles(page) {
  let last = await styles(page);
  let same = 0;
  for (let i = 0; i < 20 && same < 2; i++) {
    await page.clock.runFor(500);
    await page.waitForTimeout(150);
    const next = await styles(page);
    same = next === last ? same + 1 : 0;
    last = next;
  }
  return last;
}

const name = (file) => file.replace(/\/?index\.html$/, '').replaceAll('/', '_') || 'start';
// 100 пикселей: столько может дрогнуть сглаживание букв и движущаяся героиня.
const shot = { animations: 'disabled', maxDiffPixels: 100, threshold: 0, timeout: 20_000 };

for (const size of SIZES) {
  test.describe(`${size.width}px`, () => {
    test.use({ viewport: size });
    for (const file of pages) {
      test(file, async ({ page }) => {
        await open(page, file);
        const id = `${name(file)}-${size.width}`;
        // Стили снимаем первыми: полностраничный снимок временно меняет высоту окна.
        const digest = await stableStyles(page);
        await expect(page).toHaveScreenshot(`${id}.png`, { ...shot, fullPage: true });
        expect(digest).toMatchSnapshot(`${id}.txt`);
      });
    }
  });
}

test.describe('наведение', () => {
  for (const lang of ['ru', 'en']) {
    for (const section of ['projects', 'side-quests', 'contact']) {
      test(`${lang}/${section}`, async ({ page }) => {
        await open(page, `${lang}/${section}/index.html`);
        const spots = page.locator('.chot');
        const total = await spots.count();
        expect(total).toBeGreaterThan(0);
        for (let i = 0; i < total; i++) {
          await spots.nth(i).focus();
          await spots.nth(i).hover();
          await settle(page);
          await expect(page).toHaveScreenshot(`hover-${lang}-${section}-${i}.png`, shot);
        }
      });
    }
    test(`${lang}/journey`, async ({ page }) => {
      await open(page, `${lang}/journey/index.html#map`);
      await expect(page).toHaveScreenshot(`map-${lang}.png`, shot);
      const spots = page.locator('.hs');
      expect(await spots.count()).toBe(5);
      for (let i = 0; i < 5; i++) {
        await spots.nth(i).hover();
        await settle(page);
        await expect(page).toHaveScreenshot(`map-${lang}-${i}.png`, shot);
      }
      await spots.nth(2).click();
      await page.clock.runFor(15000);
      await expect(page).toHaveScreenshot(`map-${lang}-walk.png`, shot);
    });
    test(`${lang}/start`, async ({ page }) => {
      await open(page, `index.html?lang=${lang}`);
      for (const half of ['game', 'classic']) {
        await page.locator(`.half.${half}`).hover();
        await settle(page);
        await expect(page).toHaveScreenshot(`start-${lang}-${half}.png`, shot);
      }
    });
  }
});
