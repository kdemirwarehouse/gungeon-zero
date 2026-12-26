/**
 * Renders the trailer and README media from the real game.
 *
 * The game loop is stepped frame by frame while a small autopilot plays, so the
 * video is smooth on any machine. Sound effects are logged from the game's own
 * WebAudio calls and re-synthesised here, on top of a generated chiptune.
 *
 * Usage: npm run trailer   (needs ffmpeg and a Playwright Chromium)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';

const FPS = 30;
const RATE = 44100;
const OUT = 'docs/media';
const work = mkdtempSync(join(tmpdir(), 'trailer-'));
mkdirSync(OUT, { recursive: true });

/** Runs in the page: repeatable randomness and an AudioContext that only takes notes. */
function instrument() {
  let seed = 7;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  window.__clock = 0;
  window.__sounds = [];
  const param = (log, key) => ({
    setValueAtTime: (value) => (log[key] = value),
    exponentialRampToValueAtTime: (value, time) => {
      log[`${key}End`] = value;
      log.end = time;
    },
  });
  window.AudioContext = class {
    state = 'running';
    destination = {};
    get currentTime() {
      return window.__clock;
    }
    createOscillator() {
      const log = {};
      return {
        frequency: param(log, 'freq'),
        set type(value) {
          log.type = value;
        },
        connect: (gain) => {
          gain.log.osc = log;
          return gain;
        },
        start: (time) => (log.start = time),
        stop: () => {},
      };
    }
    createGain() {
      const log = {};
      const gain = param(log, 'gain');
      return {
        log,
        gain,
        connect: () => window.__sounds.push(log),
      };
    }
  };
}

/** Runs in the page: keep distance, shoot the nearest enemy, dash out of trouble. */
function autopilot() {
  const scene = window.__game.scene.getScene('GameScene');
  if (!scene.controls || scene.controls.isBot) return;
  scene.controls.isBot = true;
  scene.controls.read = (player, enemies) => {
    const move = { x: 0, y: 0 };
    let closest = Infinity;
    const flee = (object, range, weight) => {
      const dx = player.x - object.x;
      const dy = player.y - object.y;
      const distance = Math.hypot(dx, dy) || 1;
      closest = Math.min(closest, distance);
      if (distance > range) return;
      const force = (weight * (range - distance)) / range;
      move.x += (dx / distance) * force;
      move.y += (dy / distance) * force;
    };
    enemies.getChildren().forEach((e) => flee(e, 220, 2.5));
    scene.enemyBullets.getChildren().forEach((b) => b.active && flee(b, 110, 4));
    // Circle around the arena and stay away from the walls.
    const dx = 400 - player.x;
    const dy = 300 - player.y;
    move.x += dx / 260 - dy / 400;
    move.y += dy / 200 + dx / 400;
    const target = enemies.nearest(player.x, player.y);
    return {
      move,
      aim: target ? Math.atan2(target.y - player.y, target.x - player.x) : player.rotation,
      fire: Boolean(target) && !window.__holdFire,
      dash: closest < 55,
    };
  };
}

await build({ logLevel: 'error' });
const server = await preview({ preview: { port: 4180 } });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('pageerror', (error) => {
  throw error;
});
await page.addInitScript(instrument);
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => window.__game?.scene.isActive('MenuScene'));
await page.evaluate(() => window.__game.loop.sleep());

let frame = 0;
let ticks = 0;

/** Advances the game without capturing anything. */
async function advance(count) {
  await page.evaluate(() => (window.__heard = window.__sounds.length));
  for (let i = 0; i < count; i++) {
    await page.evaluate(autopilot);
    await page.evaluate(
      ([time, delta]) => window.__game.step(time, delta),
      [(ticks++ * 1000) / FPS, 1000 / FPS],
    );
  }
}

async function record(seconds, caption = '', still = '') {
  for (let i = 0; i < seconds * FPS; i++) {
    await page.evaluate(autopilot);
    const image = await page.evaluate(
      ([time, delta, text, video]) => {
        window.__clock = video;
        window.__game.step(time, delta);
        // Captions are composited outside the game so they never affect it.
        const source = window.__game.canvas;
        const canvas = (window.__frame ??= document.createElement('canvas'));
        canvas.width = source.width;
        canvas.height = source.height;
        const context = canvas.getContext('2d');
        context.drawImage(source, 0, 0);
        if (text) {
          context.fillStyle = 'rgba(0,0,0,0.75)';
          context.fillRect(0, 540, 800, 44);
          context.fillStyle = '#ffdd00';
          context.font = "14px 'Press Start 2P'";
          context.textAlign = 'center';
          context.fillText(text, 400, 570);
        }
        return canvas.toDataURL('image/png').split(',')[1];
      },
      [(ticks++ * 1000) / FPS, 1000 / FPS, caption, frame / FPS],
    );
    const png = Buffer.from(image, 'base64');
    writeFileSync(join(work, `${String(frame).padStart(5, '0')}.png`), png);
    if (still && i === Math.floor(seconds * FPS * 0.75)) writeFileSync(`${OUT}/${still}.png`, png);
    frame += 1;
  }
}

/**
 * Starts a level at a given wave, then fast-forwards without recording and without
 * shooting, so the scene opens with the enemies of that wave already on screen.
 */
async function startLevel(level, score, wave, warmUp) {
  await page.evaluate(
    ([l, s]) => {
      const { scene } = window.__game;
      window.__holdFire = true;
      scene.getScenes(true).forEach((active) => scene.stop(active.scene.key));
      scene.start('GameScene', { level: l, score: s });
    },
    [level, score],
  );
  await advance(2);
  await page.evaluate((w) => {
    const scene = window.__game.scene.getScene('GameScene');
    if (w === 1) return;
    scene.time.removeAllEvents();
    scene.enemyGroup.clear(true, true);
    scene.waves.alive = 0;
    scene.waves.index = w - 2;
    scene._startNextWave();
  }, wave);
  await advance(warmUp * FPS);
  await page.evaluate(() => {
    window.__holdFire = false;
    window.__sounds.length = window.__heard;
  });
}

await record(3, '', 'menu');
await startLevel(2, 1900, 4, 9);
await record(7, 'SURVIVE THE WAVES', 'gameplay');
await startLevel(4, 8600, 5, 8);
await record(8, 'DASH THROUGH THE SWARM', 'swarm');
await startLevel(5, 14800, 1, 1);
await record(9, 'FACE THE BOSS', 'boss');
await page.evaluate(() => {
  const { scene } = window.__game;
  scene.getScenes(true).forEach((active) => scene.stop(active.scene.key));
  scene.start('MenuScene');
});
await record(3, 'PLAY IT IN YOUR BROWSER');

const sounds = await page.evaluate(() => window.__sounds);
await browser.close();
await server.close();

// ── Soundtrack ──────────────────────────────────────────────────────────────

const mix = new Float32Array(Math.ceil((frame / FPS) * RATE));
function tone({ type, freq, freqEnd = freq, gain, gainEnd = 0.001, start, end }) {
  const length = Math.floor((end - start) * RATE);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const at = Math.floor(start * RATE) + i;
    if (at >= mix.length) return;
    const t = i / length;
    phase += (freq * (freqEnd / freq) ** t) / RATE;
    const p = phase % 1;
    const wave =
      type === 'square'
        ? p < 0.5
          ? 1
          : -1
        : type === 'sawtooth'
          ? 2 * p - 1
          : 1 - 4 * Math.abs(p - 0.5);
    mix[at] += wave * gain * (gainEnd / gain) ** t;
  }
}
sounds.forEach(tone);

// A minor-key bass line and arpeggio at 132 BPM.
const note = (midi) => 440 * 2 ** ((midi - 69) / 12);
const step = 60 / 132 / 2;
const roots = [45, 45, 41, 43];
for (let i = 0; i * step < frame / FPS - step; i++) {
  const root = roots[Math.floor(i / 8) % roots.length];
  const start = i * step;
  tone({ type: 'triangle', freq: note(root), gain: 0.16, start, end: start + step * 0.9 });
  const arp = note(root + [12, 19, 24, 19][i % 4]);
  tone({ type: 'square', freq: arp, gain: 0.025, start, end: start + step * 0.6 });
}

const wav = Buffer.alloc(44 + mix.length * 2);
wav.write('RIFF', 0);
wav.writeUInt32LE(36 + mix.length * 2, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(mix.length * 2, 40);
mix.forEach((v, i) => wav.writeInt16LE(Math.round(Math.tanh(v) * 32000), 44 + i * 2));
writeFileSync(join(work, 'sound.wav'), wav);

// ── Encode ──────────────────────────────────────────────────────────────────

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const frames = ['-framerate', String(FPS), '-i', join(work, '%05d.png')];
ffmpeg(
  ...frames,
  '-i',
  join(work, 'sound.wav'),
  ...['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-c:a', 'aac', '-b:a', '128k'],
  ...['-shortest', '-movflags', '+faststart', `${OUT}/trailer.mp4`],
);
ffmpeg(
  ...['-ss', '11', '-t', '6', '-i', `${OUT}/trailer.mp4`, '-vf'],
  'fps=12,scale=600:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none',
  `${OUT}/preview.gif`,
);
rmSync(work, { recursive: true, force: true });
console.log(`Wrote ${frame} frames to ${OUT}/trailer.mp4`);
