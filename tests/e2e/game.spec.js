import { expect, test } from '@playwright/test';

const active = (page, key) => page.evaluate((k) => window.__game?.scene.isActive(k) ?? false, key);
const read = (page) =>
  page.evaluate(() => {
    const scene = window.__game.scene.getScene('GameScene');
    return { score: scene.score, hp: scene.player.hp, x: scene.player.x };
  });

async function startGame(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect.poll(() => active(page, 'MenuScene')).toBe(true);
  await page.keyboard.press('Enter');
  await expect.poll(() => active(page, 'GameScene')).toBe(true);
  return errors;
}

test('boots, starts and moves the player', async ({ page }) => {
  const errors = await startGame(page);
  const before = await read(page);
  await page.keyboard.down('d');
  await expect.poll(async () => (await read(page)).x).toBeGreaterThan(before.x + 20);
  await page.keyboard.up('d');
  expect(errors).toEqual([]);
});

test('pauses and resumes', async ({ page }) => {
  await startGame(page);
  await page.keyboard.press('p');
  await expect.poll(() => active(page, 'PauseScene')).toBe(true);
  await page.keyboard.press('p');
  await expect.poll(() => active(page, 'GameScene')).toBe(true);
});

test('scores each kill exactly once after a level restart', async ({ page }) => {
  await startGame(page);
  for (const level of [2, 3]) {
    await page.evaluate((l) => {
      window.__game.scene.getScene('GameScene').scene.restart({ level: l, score: 0 });
    }, level);
    await expect.poll(async () => (await read(page)).score).toBe(0);
    await page.evaluate(() => {
      window.__game.scene.getScene('GameScene').enemyGroup.spawn('basic').takeDamage(999);
    });
    expect((await read(page)).score).toBe(100);
  }
});

test('shows game over and saves the high score', async ({ page }) => {
  await startGame(page);
  await page.evaluate(() => {
    const scene = window.__game.scene.getScene('GameScene');
    scene.enemyGroup.spawn('tank').takeDamage(999);
    scene.player.takeDamage(999, 0, 0);
  });
  await expect.poll(() => active(page, 'GameOverScene')).toBe(true);
  const best = await page.evaluate(() => localStorage.getItem('gungeon-zero:high-score'));
  expect(best).toBe('300');
});

const liveBullets = (page) =>
  page.evaluate(
    () =>
      window.__game.scene
        .getScene('GameScene')
        .bulletGroup.getChildren()
        .filter((b) => b.active).length,
  );

test('fires while the mouse button is held', async ({ page }) => {
  await startGame(page);
  await page.mouse.move(700, 300);
  await page.mouse.down();
  await expect.poll(() => liveBullets(page)).toBeGreaterThan(0);
  await page.mouse.up();
});

test('dashes further than walking', async ({ page }) => {
  await startGame(page);
  await page.keyboard.down('d');
  await page.keyboard.down('Shift');
  await expect
    .poll(() =>
      page.evaluate(() => window.__game.scene.getScene('GameScene').player.body.velocity.x),
    )
    .toBeGreaterThan(400);
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('left thumb moves, right thumb fires', async ({ page }) => {
    await startGame(page);
    const before = await read(page);
    const session = await page.context().newCDPSession(page);
    const canvas = await page.locator('canvas').boundingBox();
    const at = (rx, ry, id) => ({
      x: canvas.x + canvas.width * rx,
      y: canvas.y + canvas.height * ry,
      id,
    });
    const touch = (type, touchPoints) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints });

    await touch('touchStart', [at(0.2, 0.7, 1)]);
    await touch('touchStart', [at(0.2, 0.7, 1), at(0.8, 0.7, 2)]);
    await touch('touchMove', [at(0.3, 0.7, 1), at(0.8, 0.7, 2)]);
    await expect.poll(async () => (await read(page)).x).toBeGreaterThan(before.x + 20);
    await expect.poll(() => liveBullets(page)).toBeGreaterThan(0);
    await touch('touchEnd', []);
  });
});

test('can shoot an enemy that is standing on the player', async ({ page }) => {
  await startGame(page);
  await page.evaluate(() => {
    const scene = window.__game.scene.getScene('GameScene');
    const enemy = scene.enemyGroup.spawn('fast');
    scene.player.invulnerableTime = 1e9;
    enemy.body.reset(scene.player.x, scene.player.y);
  });
  await page.mouse.move(700, 300);
  await page.mouse.down();
  await expect.poll(async () => (await read(page)).score).toBeGreaterThanOrEqual(150);
});
