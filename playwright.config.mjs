import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.PORT || 4173);

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}/portfolio/`,
    viewport: { width: 1440, height: 900 },
    trace: 'off',
  },
  // Сайт раздаётся из подпапки /portfolio/, как на GitHub Pages:
  // так сразу видно ссылки, которые работают только от корня домена.
  webServer: {
    command: 'node tests/server.mjs',
    url: `http://127.0.0.1:${PORT}/portfolio/index.html`,
    env: { PORT: String(PORT), SITE_ROOT: process.env.SITE_ROOT || '' },
    reuseExistingServer: false,
  },
  projects: [
    { name: 'files', testMatch: 'files.spec.mjs' },
    { name: 'browser', testMatch: 'browser.spec.mjs' },
    {
      name: 'visual',
      testMatch: 'visual.spec.mjs',
      snapshotPathTemplate: 'tests/.snapshots/{arg}{ext}',
    },
  ],
});
