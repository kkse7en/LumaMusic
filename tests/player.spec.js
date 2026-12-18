import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '为你推荐' })).toBeVisible();
});
test('daily mix, scrubbing and playback across views', async ({ page }) => {
  await page.locator('.daily button').click();
  const progress = page.getByLabel('播放进度');
  await expect
    .poll(async () => Number(await progress.inputValue()))
    .toBeGreaterThan(0);
  await progress.click();
  await expect
    .poll(async () => Number(await progress.inputValue()))
    .toBeGreaterThan(30);
  const title = page.locator('.now b');
  const previous = await title.innerText();
  await page.getByTitle('下一首', { exact: true }).click();
  await expect(title).not.toHaveText(previous);
  await page.getByText('探索', { exact: true }).click();
  await expect(page.getByTitle('暂停', { exact: true })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByTitle('播放', { exact: true })).toBeVisible();
  await page.getByTitle('播放队列').click();
  await expect(page.locator('.queue .song')).toHaveCount(9);
  await page.locator('.queue [title="移出队列"]:enabled').first().click();
  await expect(page.locator('.queue .song')).toHaveCount(8);
});
test('search, source filter and playlist creation', async ({ page }) => {
  await page.keyboard.press('Control+k');
  await page.getByLabel('搜索', { exact: true }).fill('陈屿');
  await page.keyboard.press('Enter');
  await expect(page.locator('main .song')).toHaveCount(1);
  await page.locator('.src-btn').click();
  await page.locator('.right').getByText('QQ 音乐').click();
  await expect(page.locator('main .song')).toHaveCount(0);
  await page.locator('.src-btn').click();
  await page.getByText('全部音源').click();
  await page.getByTitle('更多操作').click();
  await page.getByText('添加到歌单').click();
  await page.getByText('创建新歌单').click();
  await page.locator('.dialog input').fill('测试歌单');
  await page.getByText('保存').click();
  await page.reload();
  await page.getByText('测试歌单').click();
  await expect(page.locator('main .song')).toHaveCount(1);
  await page.getByTitle('删除歌单').click();
  await page.getByText('确定').click();
  await expect(page.getByText('测试歌单')).toHaveCount(0);
});
test('local file playback, persistence and removal', async ({ page }) => {
  await page.getByText('本地音乐', { exact: true }).click();
  await page.locator('input[type=file]').setInputFiles('src/assets/0.mp3');
  await page.locator('main .song-main').click();
  await expect
    .poll(async () => Number(await page.getByLabel('播放进度').inputValue()))
    .toBeGreaterThan(0);
  await page.reload();
  await page.getByText('本地音乐', { exact: true }).click();
  await page.getByTitle('更多操作').click();
  await page.getByText('移除本地音乐').click();
  await page.getByText('移除', { exact: true }).click();
  await expect(page.locator('main .song')).toHaveCount(0);
});
