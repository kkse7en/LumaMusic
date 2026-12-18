import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://127.0.0.1:4199',
    viewport: { width: 1366, height: 768 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command:
      'npm run build && npx vite preview --host 127.0.0.1 --port 4199 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4199',
  },
});
