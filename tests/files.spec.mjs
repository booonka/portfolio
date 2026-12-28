// Проверки файлов без браузера: ссылки, картинки, порядок в папках, пары RU и EN.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, files, pages, read } from './site.mjs';

const has = new Set(files);
const code = files.filter((f) => /\.(html|css|js)$/.test(f) && !/\/pack\d+\.js$/.test(f));

/** Картинки, адреса которых собираются в скриптах, поэтому в тексте их целиком нет. */
const FRAMES = ['1', '2', '3', '4'];
const BLINK = [...FRAMES, 'fx'];
const hover = (section, objects) =>
  Object.entries(objects).flatMap(([key, frames]) =>
    frames.map((f) => `assets/img/${section}/hover/${key}${f && `-${f}`}.webp`),
  );
const LIFT = ['', 'bg'];
const FROM_SCRIPTS = [
  ...['ru', 'en'].map((lang) => `assets/img/start/classic-${lang}.webp`),
  ...['idle', 'hover'].map((state) => `assets/img/journey/pin-${state}.png`),
  ...hover('journey', { about: LIFT, resume: LIFT, projects: LIFT, side: LIFT, contacts: LIFT }),
  ...hover('projects', { bank: LIFT, ai: LIFT, car: LIFT }),
  ...hover('side-quests', { articles: BLINK, teach: BLINK, vibe: BLINK }),
  ...hover('contact', {
    phone: BLINK, tg: FRAMES, behance: BLINK, dribbble: BLINK, li: BLINK, dsg: BLINK, resume: FRAMES,
  }),
];

/** Все адреса, которые упомянуты в файле: ссылки, картинки, стили, скрипты. */
function links(file) {
  // Приложение трекера приходит готовым из другого репозитория: берём из него только скрипты с картинками.
  const isApp = file === 'assets/prototypes/workout-tracker/app.html';
  const text = file === '404.html' ? read(file).replace(/<base [^>]*>/, '') : read(file);
  const found = [];
  if (file.endsWith('.html')) {
    const attrs = isApp ? /<script src="([^"]+)"/g : /\s(?:href|src|data-src|data-art|data-phone)="([^"]*)"/g;
    for (const [, url] of text.matchAll(attrs)) found.push(url);
    if (/\bsrc='ui\.html'/.test(text)) found.push('ui.html'); // прототип плагина открывает свой экран скриптом
  }
  if (!isApp && !file.endsWith('.js')) {
    for (const [, url] of text.matchAll(/url\(\s*['"]?([^'")]+)/g)) found.push(url);
  }
  return found
    .map((url) => url.trim().replaceAll('&amp;', '&'))
    .filter((url) => url && !/^(https?:|data:|mailto:|tel:|blob:)/.test(url));
}

function resolve(file, url) {
  const [target, hash = ''] = url.split('#');
  const clean = decodeURIComponent(target.split('?')[0]);
  return { path: clean ? path.posix.join(path.posix.dirname(file), clean) : file, hash };
}

test('все ссылки ведут на существующие файлы', () => {
  const broken = code.flatMap((file) =>
    links(file)
      .filter((url) => !has.has(resolve(file, url).path))
      .map((url) => `${file} → ${url}`),
  );
  expect(broken).toEqual([]);
});

test('ссылки с якорем ведут на существующий раздел', () => {
  // Якоря, которые обрабатывают скрипты, а не разметка.
  const special = { 'journey/index.html': ['map'], 'workout-tracker/index.html': ['phone-only'] };
  const broken = pages.flatMap((file) =>
    links(file)
      .map((url) => ({ url, ...resolve(file, url) }))
      .filter(({ path: target, hash }) => hash && target.endsWith('.html') && has.has(target))
      .filter(({ path: target, hash }) => {
        const key = Object.keys(special).find((end) => target.endsWith(end));
        return !special[key]?.includes(hash) && !read(target).includes(`id="${hash}"`);
      })
      .map(({ url }) => `${file} → ${url}`),
  );
  expect(broken).toEqual([]);
});

test('все адреса относительные, сайт работает из подпапки', () => {
  const absolute = code.flatMap((file) =>
    links(file)
      .filter((url) => url.startsWith('/'))
      .map((url) => `${file} → ${url}`),
  );
  expect(absolute).toEqual([]);
});

test('нет неиспользуемых файлов', () => {
  const used = new Set([...pages, ...FROM_SCRIPTS]);
  for (const file of code) for (const url of links(file)) used.add(resolve(file, url).path);
  const service = /^(README\.md|LICENSE|package(-lock)?\.json|playwright\.config\.mjs)$/;
  expect(files.filter((f) => !used.has(f) && !service.test(f))).toEqual([]);
});

test('картинки, которые подставляют скрипты, на месте', () => {
  expect(FROM_SCRIPTS.filter((f) => !has.has(f))).toEqual([]);
});

test('у каждой русской страницы есть английская и наоборот', () => {
  // Резюме есть только на русском, английские страницы ссылаются на него с пометкой.
  const onlyRussian = ['resume/index.html'];
  const list = (lang) => pages.filter((f) => f.startsWith(`${lang}/`)).map((f) => f.slice(3));
  expect(list('en')).toEqual(list('ru').filter((f) => !onlyRussian.includes(f)));
});

test('переключатель языка ведёт на ту же страницу', () => {
  const wrong = pages.flatMap((file) => {
    const [lang, ...rest] = file.split('/');
    if (!['ru', 'en'].includes(lang) || file === `${lang}/resume/index.html`) return [];
    const other = lang === 'ru' ? 'en' : 'ru';
    const target = [other, ...rest].join('/');
    return [...read(file).matchAll(/<a\b[^>]*hreflang="(\w+)"[^>]*>/g)]
      .filter(([, to]) => to === other)
      .map(([tag]) => resolve(file, /href="([^"]+)"/.exec(tag)[1]).path)
      .filter((to) => to !== target)
      .map((to) => `${file} → ${to}`);
  });
  expect(wrong).toEqual([]);
});

test('у русской и английской страницы одинаковая разметка', () => {
  const shape = (file) => (read(file).match(/<(section|h1|h2|h3|figure|iframe|img|button)\b/g) ?? []).sort().join('');
  const differ = pages
    .filter((f) => f.startsWith('ru/') && has.has(f.replace(/^ru/, 'en')))
    .filter((f) => shape(f) !== shape(f.replace(/^ru/, 'en')));
  expect(differ).toEqual([]);
});

test('у каждой страницы указаны язык, заголовок и ширина для телефона', () => {
  const wrong = pages.filter((file) => {
    const text = read(file);
    const lang = /^(ru|en)\//.exec(file)?.[1] ?? 'ru';
    return !(
      text.includes(`<html lang="${lang}"`) &&
      /<title>[^<]+<\/title>/.test(text) &&
      text.includes('name="viewport"')
    );
  });
  expect(wrong).toEqual([]);
});

test('на одной странице нет одинаковых id', () => {
  const twice = pages.flatMap((file) => {
    const ids = [...read(file).matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    return ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${file} #${id}`);
  });
  expect(twice).toEqual([]);
});

test('в обычной версии нет слов из игровой', () => {
  const game = /маяк|обсерватори|мастерск|лагер|замок на|кошк|lighthouse|observatory|workshop|campfire|castle/i;
  const wrong = pages
    .filter((f) => f.includes('/classic/'))
    .flatMap((file) => {
      const text = read(file).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
      const word = game.exec(text);
      return word ? [`${file}: ${text.slice(Math.max(0, word.index - 30), word.index + 30).trim()}`] : [];
    });
  expect(wrong).toEqual([]);
});

test('стили и скрипты лежат в своих файлах', () => {
  // В самих страницах остаются только данные и пара строк, которые должны сработать до загрузки стилей.
  const heavy = pages.flatMap((file) =>
    [...read(file).matchAll(/<(style|script)(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/\1>/g)]
      .filter(([, , body]) => body.length > 900)
      .map(([, tag]) => `${file}: <${tag}>`),
  );
  expect(heavy).toEqual([]);
});

test('картинки не тяжелее 700 КБ', () => {
  const heavy = files
    .filter((f) => /^assets\/img\/.*\.(png|webp|jpe?g)$/.test(f))
    .filter((f) => fs.statSync(path.join(ROOT, f)).size > 700 * 1024);
  expect(heavy).toEqual([]);
});
