import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { meter } from './audio.js';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 160));
  });
  await page.addInitScript(meter);
  await page.route('**/*', (route) => {
    if (route.request().resourceType() === 'document')
      return route.fulfill({
        contentType: 'text/html',
        path: 'offline/index.html',
      });
    errors.push(
      'unexpected network request ' + route.request().url().slice(0, 100),
    );
    return route.abort();
  });
  await page.goto('http://localhost:4199/', { timeout: 60000 });
  await page.context().setOffline(true);
  await page.locator('.daily-recommend-card button').click();
  await page.waitForFunction(() => window.peak?.() > 0.001);
  await page.locator('.progress input').click();
  await page.waitForFunction(
    () => Number(document.querySelector('.progress input').value) > 20,
  );
  const art = await page
    .locator('.now-title .art')
    .evaluate((el) => getComputedStyle(el).backgroundImage.slice(0, 40));
  assert.match(art, /data:image/);
  assert.ok(
    await page.evaluate(() => document.fonts.check('900 20px ArchivoWide')),
  );
  await page.locator('.gear').click();
  await page.getByText('音效', { exact: true }).click();
  await page.getByText('低音增强', { exact: true }).click();
  await page.waitForFunction(() => window.bands[0].gain.value > 5.8);
  await page.locator('.shell > input.files').setInputFiles('src/assets/9.mp3');
  await page.locator('.library .track .title').click();
  await page.waitForFunction(
    () =>
      Number(document.querySelector('.progress input').value) > 0.3 &&
      window.peak() > 0.001,
  );
  assert.deepEqual(errors, []);
  console.log(
    'Offline playback, seek, cover art, fonts, EQ and local audio passed with network disabled.',
  );
} finally {
  await browser.close();
}
