import { describe, expect, it } from 'vitest';
import { ENEMY_STATS, LEVELS } from '../../src/core/config.js';

describe('level data', () => {
  const waves = LEVELS.flatMap((level) => level.waves);

  it('only references enemy types that exist', () => {
    for (const type of waves.flatMap((wave) => wave.types)) {
      expect(ENEMY_STATS).toHaveProperty(type);
    }
  });

  it('spawns instant waves completely', () => {
    // An instant wave spawns one enemy per listed type, so count must match.
    for (const wave of waves.filter((w) => w.spawnInterval === 0)) {
      expect(wave.count).toBe(wave.types.length);
    }
  });
});
