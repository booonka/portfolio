// Проверки в браузере: страницы открываются без ошибок и делают то, что должны.
import { test, expect } from '@playwright/test';
import { pages } from './site.mjs';

/** Собирает ошибки страницы: сбои в скриптах, сообщения об ошибках и ненайденные файлы. */
function watch(page) {
  const problems = [];
  page.on('pageerror', (e) => problems.push(`скрипт: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && m.location().url.includes('/portfolio/')) problems.push(`консоль: ${m.text()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/portfolio/')) problems.push(`${r.status()}: ${r.url()}`);
  });
  return problems;
}

// Шрифты Google во вложенных прототипах не нужны: тест не должен зависеть от чужого сервера.
test.beforeEach(({ context }) =>
  context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort()),
);

test.describe('страница открывается без ошибок', () => {
  for (const file of pages) {
    test(file, async ({ page }) => {
      const problems = watch(page);
      await page.goto(file, { waitUntil: 'load' });
      // Прокручиваем до конца, чтобы загрузилось и то, что ниже первого экрана.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
          scrollTo(0, y);
          await new Promise((done) => setTimeout(done, 40));
        }
      });
      await page.waitForLoadState('networkidle');
      const broken = await page.evaluate(() =>
        [...document.images].filter((i) => i.src && i.complete && !i.naturalWidth).map((i) => i.src),
      );
      expect(broken).toEqual([]);
      expect(problems).toEqual([]);
    });
  }
});

test.describe('стартовая страница', () => {
  test('переключает язык и ведёт в обе версии', async ({ page }) => {
    const title = page.getByRole('heading', { level: 1 });
    await page.goto('index.html?lang=ru');
    await expect(title.getByText('Иванова Божена')).toBeVisible();
    await page.getByRole('button', { name: 'EN' }).click();
    await expect(title.getByText('Bozhena Ivanova')).toBeVisible();
    await expect(title.getByText('Иванова Божена')).toBeHidden();
    await expect(page.locator('[data-go=game]')).toHaveAttribute('href', 'en/journey/index.html');
    await page.locator('[data-go=classic]').click();
    await expect(page).toHaveURL(/\/en\/classic\/index\.html$/);
  });

  test('показывается и тем, кто уже выбирал версию', async ({ page }) => {
    await page.goto('ru/classic/index.html');
    await page.goto('ru/index.html');
    await expect(page).toHaveURL(/\/portfolio\/index\.html\?start&lang=ru$/);
    await expect(page.locator('[data-go=game]')).toBeVisible();
  });
});

test.describe('путешествие по карте', () => {
  test('вступление ведёт на карту', async ({ page }) => {
    await page.goto('ru/journey/index.html');
    await expect(page.locator('#greet')).toBeVisible();
    await page.keyboard.press('Enter'); // показать реплику целиком
    await page.getByRole('button', { name: /Дальше/ }).click();
    await page.locator('#bubble').click();
    await page.getByRole('button', { name: 'В путь' }).click();
    await expect(page.locator('#intro')).toBeHidden();
    await expect(page.locator('#mb')).toContainText('Куда отправимся?');
  });

  test('Esc пропускает вступление', async ({ page }) => {
    await page.goto('en/journey/index.html');
    await page.keyboard.press('Escape');
    await expect(page.locator('#map')).toBeVisible();
    await expect(page.locator('#intro')).toBeHidden();
  });

  const PLACES = ['about', 'experience', 'projects', 'side-quests', 'contact'];
  PLACES.forEach((place, i) => {
    test(`героиня доходит до места: ${place}`, async ({ page }) => {
      await page.clock.install();
      await page.goto('ru/journey/index.html#map');
      await page.locator('.hs').nth(i).click();
      await page.clock.runFor(20_000);
      const open = page.locator('#mb a.btn');
      await expect(open).toHaveAttribute('href', `../${place}/index.html`);
      await open.click();
      await expect(page).toHaveURL(new RegExp(`/ru/${place}/index\\.html$`));
    });
  });
});

test.describe('сцены', () => {
  for (const section of ['projects', 'side-quests', 'contact']) {
    test(`${section}: наведение меняет реплику и оживляет предмет`, async ({ page }) => {
      await page.goto(`ru/${section}/index.html`);
      const bubble = page.locator('.cbubble');
      const greeting = await bubble.textContent();
      const spots = page.locator('.chot');
      for (let i = 0; i < (await spots.count()); i++) {
        await spots.nth(i).hover();
        await expect(bubble).toHaveText(await spots.nth(i).getAttribute('data-say'));
        await expect(page.locator('.lift.up').first()).toBeAttached();
      }
      await page.mouse.move(2, 2);
      await expect(bubble).toHaveText(greeting);
      await expect(page.locator('.lift.up')).toHaveCount(0);
    });
  }
});

test('«Обо мне»: экраны переключаются стрелками', async ({ page }) => {
  await page.goto('ru/about/index.html');
  const current = page.locator('.blk.on');
  const first = await current.textContent();
  await page.locator('#next').click();
  await expect(current).toHaveCount(1);
  await expect(current).not.toHaveText(first);
  await page.keyboard.press('ArrowUp');
  await expect(current).toHaveText(first);
});

test('«Опыт»: кнопка ведёт к следующему месту работы', async ({ page }) => {
  await page.goto('ru/experience/index.html');
  await page.locator('#next').click();
  await expect(page).toHaveURL(/#dikat$/);
  await expect(page.locator('.st').nth(1)).toHaveClass(/\bon\b/);
});

test.describe('кейсы', () => {
  for (const version of ['ru/', 'ru/classic/', 'en/', 'en/classic/']) {
    test(`${version} автокредит: схема нарисована, прототип нажимается`, async ({ page }) => {
      await page.goto(`${version}projects/auto-loan/index.html`);
      expect(await page.locator('svg.uf-lines path').count()).toBeGreaterThan(10);
      await expect(page.locator('svg.uf-lines')).toHaveCSS('position', 'absolute');
      await page.locator('.proto').scrollIntoViewIfNeeded();
      const main = page.frameLocator('.pbox >> nth=0 >> .ps[data-s="Main"] iframe');
      await main.locator('body').waitFor();
      // Экраны просят открыть друг друга сообщением, и обе темы переходят вместе.
      await page.evaluate(() => postMessage({ ipak: 'go', to: 'Step1' }, '*'));
      for (const screen of await page.locator('.ps[data-s="Step1"]').all()) {
        await expect(screen).toHaveCSS('visibility', 'visible');
      }
      await page.locator('.prestart').first().click();
      await expect(page.locator('.ps[data-s="Main"]').first()).toHaveCSS('visibility', 'visible');
    });

    test(`${version} AI-ассистент: прототипы помещаются в колонку`, async ({ page }) => {
      await page.goto(`${version}projects/ai-business-assistant/index.html`);
      for (const box of await page.locator('.embox').all()) {
        const outer = await box.boundingBox();
        const inner = await box.locator('iframe').boundingBox();
        expect(inner.width).toBeLessThanOrEqual(outer.width + 1);
      }
    });
  }

  test('трекер: прототип открывает экран, про который сейчас читают', async ({ page }) => {
    await page.goto('ru/side-quests/workout-tracker/index.html');
    await page.locator('[data-screen]').nth(3).scrollIntoViewIfNeeded();
    await expect(page.locator('[data-screen].scr-on')).toHaveCount(1);
    await expect(page.frameLocator('iframe').frameLocator('#app').locator('body')).not.toBeEmpty();
  });
});

test('резюме скачивается', async ({ page }) => {
  await page.goto('ru/resume/index.html');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('a[download]').first().click(),
  ]);
  expect(file.suggestedFilename()).toBe('Ivanova_Bozhena_Product_Designer.pdf');
});

test('страница 404 ведёт на сайт с любого адреса', async ({ page }) => {
  await page.goto('ru/net/takoy/stranitsy');
  await page.getByRole('link', { name: 'На карту' }).click();
  await expect(page).toHaveURL(/\/portfolio\/ru\/journey\/index\.html$/);
});

test.describe('телефон', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const GAME = pages.filter((f) => /^(ru|en)\//.test(f) && !/\/classic\/|^(ru|en)\/(index|resume)/.test(f));
  test('вместо игровой версии открывается обычная', async ({ page }) => {
    expect(GAME.length).toBeGreaterThan(10);
    for (const file of GAME) {
      await page.goto(file);
      await expect(page, file).toHaveURL(new RegExp(`/${file.slice(0, 2)}/classic/`));
    }
  });

  test('картинки и прототипы не загружаются', async ({ page }) => {
    const heavy = [];
    page.on('request', (r) => {
      if (/assets\/(img|prototypes)\//.test(r.url())) heavy.push(r.url());
    });
    for (const file of pages.filter((f) => f.startsWith('ru/classic/') || f === 'index.html')) {
      await page.goto(file, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');
    }
    expect(heavy).toEqual([]);
  });

  test('страница не шире экрана', async ({ page }) => {
    for (const file of pages.filter((f) => f.includes('/classic/') || f === 'index.html')) {
      await page.goto(file);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(extra, file).toBeLessThanOrEqual(0);
    }
  });
});
