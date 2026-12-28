// Простой сервер для тестов и просмотра сайта на своём компьютере: npm start
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT } from './site.mjs';

const PORT = Number(process.env.PORT || 4173);
const PREFIX = '/portfolio/';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (url === '/') return res.writeHead(302, { location: PREFIX }).end();
    let file = path.join(ROOT, url.startsWith(PREFIX) ? url.slice(PREFIX.length) : '404.html');
    if (!file.startsWith(ROOT)) return res.writeHead(403).end();
    if (url.endsWith('/')) file = path.join(file, 'index.html');
    const found = url.startsWith(PREFIX) && fs.existsSync(file) && fs.statSync(file).isFile();
    if (!found) file = path.join(ROOT, '404.html');
    res.writeHead(found ? 200 : 404, {
      'content-type': TYPES[path.extname(file)] || 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}${PREFIX}`));
