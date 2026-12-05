import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from '@playwright/test';

const webPort = process.env.TAKE_OWNERSHIP_E2E_WEB_PORT ?? '4173';
const apiPort = process.env.TAKE_OWNERSHIP_E2E_API_PORT ?? '8001';
const baseURL = `http://127.0.0.1:${webPort}`;
const databaseDirectory = mkdtempSync(join(tmpdir(), 'take-ownership-e2e-'));

process.once('exit', () => rmSync(databaseDirectory, { recursive: true, force: true, maxRetries: 3 }));

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL,
    channel: 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run dev',
    url: `${baseURL}/api/products`,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    env: {
      TAKE_OWNERSHIP_DB: join(databaseDirectory, 'shop.sqlite'),
      TAKE_OWNERSHIP_API_PORT: apiPort,
      TAKE_OWNERSHIP_WEB_PORT: webPort,
      TAKE_OWNERSHIP_API_URL: `http://127.0.0.1:${apiPort}`,
    },
  },
});
