import { test, expect } from '@playwright/test';
import { meter } from './audio';

const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const messages = [];
  errors.set(page, messages);
  page.on('pageerror', (err) => messages.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') messages.push(msg.text().slice(0, 200));
  });
  await page.addInitScript(meter);
  await page.goto('/');
  await expect(page.locator('.home h1')).toContainText('听风者');
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

test('daily mix, seek, playback between views, queue and repeat', async ({
  page,
}) => {
  await page.locator('.daily-recommend-card button').click();
  await expect
    .poll(() => page.evaluate(() => window.peak?.() || 0))
    .toBeGreaterThan(0.001);
  const progress = page.getByLabel('播放进度');
  await progress.click();
  await expect
    .poll(async () => Number(await progress.inputValue()))
    .toBeGreaterThan(30);
  const title = page.locator('.now b');
  const previous = await title.innerText();
  await page.getByTitle('下一首', { exact: true }).click();
  await expect(title).not.toHaveText(previous);
  await page.getByTitle('发现').click();
  await expect(page.locator('.explore')).toBeVisible();
  await expect(page.locator('.toggle')).toHaveAttribute('title', '暂停');
  await page.keyboard.press('Space');
  await expect(page.locator('.toggle')).toHaveAttribute('title', '播放');
  await page.getByTitle('循环模式').click();
  await expect(page.getByRole('status')).toHaveText('列表循环');
  await page.getByTitle('播放队列').click();
  const queue = page.locator('.stage-screen .track');
  await expect(queue).toHaveCount(18);
  await page.getByTitle('移出队列').first().click();
  await expect(queue).toHaveCount(17);
  await page.getByText('清空其他').click();
  await expect(queue).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.stage-screen')).toHaveCount(0);
});
test('search across sources, create and maintain personal playlists', async ({
  page,
}) => {
  await page.keyboard.press('Control+k');
  await page.locator('.search-input').fill('陈屿');
  await page.keyboard.press('Enter');
  const results = page.locator('main .track');
  await expect(results).toHaveCount(2);
  await page.locator('.source-btn').click();
  await page.locator('dialog').getByText('QQ 音乐').click();
  await expect(results).toHaveCount(0);
  await page.locator('.source-btn').click();
  await page.locator('dialog').getByText('全部音源').click();
  await expect(results).toHaveCount(2);
  await results.first().getByTitle('更多操作').click();
  await page.getByText('添加到歌单').click();
  await page.getByText('创建新歌单').click();
  await page.locator('dialog input').fill('测试歌单');
  await page.locator('dialog').getByText('保存').click();
  await page.reload();
  await page.getByTitle('音乐库').click();
  await page.locator('.library-tabs').getByText('歌单').click();
  await page.getByText('测试歌单').click();
  await expect(results).toHaveCount(1);
  await page.locator('.playlist-info [title=更多]').click();
  await page.getByText('重命名').click();
  await page.locator('dialog input').fill('下班路上');
  await page.locator('dialog').getByText('保存').click();
  await expect(page.locator('h1')).toHaveText('下班路上');
  await page.locator('.playlist-info [title=更多]').click();
  await page.getByText('删除歌单').click();
  await page.getByText('确定').click();
  await expect(page.locator('.library-tabs')).toBeVisible();
  await expect(page.getByText('下班路上')).toHaveCount(0);
});
test('local audio, matching timed lyrics, persistence and removal', async ({
  page,
}) => {
  const input = page.locator('.shell > input.files');
  const audio = await import('node:fs/promises').then((fs) =>
    fs.readFile('src/assets/0.mp3'),
  );
  await input.setInputFiles([
    { name: 'Luma - 夏日.mp3', mimeType: 'audio/mpeg', buffer: audio },
    {
      name: 'Luma - 夏日.lrc',
      mimeType: 'text/plain',
      buffer: Buffer.from(
        '[00:00.00]海边的风\n[00:12.53]吹过山谷\n[00:34.00]前方',
      ),
    },
  ]);
  await page.locator('.library .track .title').click();
  await expect
    .poll(() => page.evaluate(() => window.peak?.() || 0))
    .toBeGreaterThan(0.001);
  await page.getByTitle('正在播放').click();
  await expect(page.locator('.lines .active')).toHaveText('海边的风');
  await page.locator('.lines').getByText('吹过山谷').click();
  await expect
    .poll(async () =>
      Number(await page.locator('.full .progress input').inputValue()),
    )
    .toBeGreaterThan(12);
  await expect(page.locator('.lines .active')).toHaveText('吹过山谷');
  await page.reload();
  await page.locator('.library .track .title').click();
  await expect(page.locator('.progress .lyric')).toHaveText('海边的风');
  await page.getByTitle('更多操作').click();
  await page.getByText('移除本地音乐').click();
  await page.getByText('移除', { exact: true }).click();
  await expect(page.locator('main .track')).toHaveCount(0);
  await expect(page.locator('.now b')).toHaveText('夏日来信');
});
test('library shelf, 3D flow, album, artist and follow state', async ({
  page,
}) => {
  await page.getByTitle('音乐库').click();
  await page.locator('.spine[aria-label=Redline]').click();
  await expect(page.locator('.open .record .wide')).toHaveText('Redline');
  await page.getByTitle('封面流').click();
  await expect(page.locator('.name b')).toHaveText('Good Vibes');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.name b')).toHaveText('花与风');
  await page.locator('.name .title').click();
  await expect(page.locator('h1')).toHaveText('花与风');
  await page.locator('.playlist-info [title="收藏"]').click();
  await page.locator('a.by').click();
  await expect(page.locator('.artist-info .name')).toHaveText('小森日和');
  await page.getByText('关注', { exact: true }).click();
  await page.getByTitle('音乐库').click();
  await page.getByText('已收藏', { exact: true }).click();
  await expect(page.locator('.records article')).toHaveCount(1);
  await page.locator('.library-tabs').getByText('艺人').click();
  await page.getByText('已关注', { exact: true }).click();
  await expect(page.locator('.item.artist')).toHaveCount(1);
});
test('EQ, sound feedback, theme, speed and sleep timer', async ({ page }) => {
  await page.locator('.toggle').click();
  await page.locator('.gear').click();
  await page.getByText('音效', { exact: true }).click();
  await page.getByText('低音增强').click();
  await expect(page.locator('.bars-panel input')).toHaveCount(10);
  await expect
    .poll(() => page.evaluate(() => window.bands[0].gain.value))
    .toBeGreaterThan(5.8);
  await page.getByText('通用', { exact: true }).click();
  await page.getByText('深色模式').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByText('操作提示音').click();
  await page.getByLabel('播放速度').selectOption({ label: '1.5 ×' });
  await page.getByText('定时暂停').click();
  await page.getByText('30 分钟后').click();
  await expect(
    page.locator('button.pref').filter({ hasText: '定时暂停' }),
  ).not.toHaveText(/关闭/);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByLabel('播放速度')).toHaveValue('1.5');
  await expect(page.getByText('操作提示音').locator('span')).not.toHaveClass(
    /on/,
  );
});
test('discovery categories, track menu and saved listening notes', async ({
  page,
}) => {
  await page.getByTitle('发现').click();
  await page.getByText('夜晚', { exact: true }).click();
  await expect(page.locator('.shelf .item')).toHaveCount(2);
  await page.getByText('深夜 R&B', { exact: true }).click();
  await page.getByLabel('在歌单内搜索').fill('Nightfall');
  const row = page.locator('main .track');
  await expect(row).toHaveCount(1);
  await row.click({ button: 'right' });
  await page.getByText('下一首播放').click();
  await page.keyboard.press('Control+ArrowRight');
  await expect(page.locator('.now b')).toHaveText('Nightfall');
  await page.getByTitle('正在播放').click();
  await page.getByText('听歌笔记').click();
  await page.locator('textarea').fill('下雨的傍晚');
  await page.getByText('保存笔记').click();
  await expect(page.getByText('下雨的傍晚')).toBeVisible();
  await page.getByTitle('删除笔记').click();
  await expect(page.getByText('下雨的傍晚')).toHaveCount(0);
});
test('homepage shelves, radio, navigation and desktop layout at smaller sizes', async ({
  page,
}) => {
  await page.evaluate(() => document.documentElement.classList.add('desktop'));
  for (const [width, height] of [
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [920, 660],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(async () =>
        page
          .locator('.home .strip .item .title')
          .first()
          .evaluate((el) => el.getBoundingClientRect().bottom),
      )
      .toBeLessThanOrEqual(height - 80);
    const source = await page.locator('.source-btn').boundingBox();
    expect(source.x + source.width).toBeLessThan(width - 150);
  }
  await page.locator('.fm .pill').click();
  await expect(page.locator('.toggle')).toHaveAttribute('title', '暂停');
  await page.getByTitle('换一首').click();
  await expect(page.locator('.now b')).toHaveText('告别练习');
  const shelf = page.locator('.home .shelf').first();
  await shelf.getByTitle('下一页').click();
  await expect
    .poll(() => shelf.locator('.strip').evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(150);
  await page.locator('.daily-recommend-card .hero-title').click();
  await expect(page.locator('.daily .track')).toHaveCount(18);
  await page.getByTitle('后退').click();
  await expect(page.locator('.home')).toBeVisible();
});
test('import a directory and keep bilingual lyrics together', async ({
  page,
}, testInfo) => {
  const fs = await import('node:fs/promises');
  const folder = testInfo.outputPath('library');
  await fs.mkdir(folder, { recursive: true });
  await fs.copyFile('src/assets/9.mp3', folder + '/潮声.mp3');
  await fs.writeFile(
    folder + '/潮声.lrc',
    '[00:00.00]Over the ocean\n[00:00.00]越过大海\n[00:12.00]海上的月光',
  );
  await fs.writeFile(folder + '/notes.txt', 'ignored');
  await page.locator('input[webkitdirectory]').setInputFiles(folder);
  await expect(page.locator('.library .track')).toHaveCount(1);
  await page.locator('.library .track .title').click();
  await page.locator('.now-title').click();
  await expect(page.locator('.lines button')).toHaveCount(2);
  await expect(page.locator('.lines button.active small')).toHaveText(
    '越过大海',
  );
});
