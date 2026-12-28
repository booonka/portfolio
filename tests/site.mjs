// Общее для сервера и тестов: где лежит сайт и какие в нём есть файлы.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Папка сайта. SITE_ROOT позволяет прогнать те же тесты на другой копии. */
export const ROOT = path.resolve(
  process.env.SITE_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
);

const SKIP = new Set(['node_modules', 'tests', 'test-results', 'playwright-report']);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || SKIP.has(e.name)) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [path.relative(ROOT, full).split(path.sep).join('/')];
  });
}

/** Все файлы сайта, пути от корня. */
export const files = walk(ROOT).sort();

/** Страницы, на которые заходит посетитель. */
export const pages = files.filter((f) => f.endsWith('.html') && !f.startsWith('assets/'));

export const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
