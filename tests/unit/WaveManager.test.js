import { describe, expect, it } from 'vitest';
import { WaveManager } from '../../src/core/WaveManager.js';

const level = {
  waves: [
    { count: 2, types: ['basic'], spawnInterval: 100 },
    { count: 1, types: ['boss'], spawnInterval: 0 },
  ],
};

describe('WaveManager', () => {
  it('walks through the waves and then returns null', () => {
    const waves = new WaveManager(level);
    expect(waves.next()).toBe(level.waves[0]);
    expect(waves.number).toBe(1);
    expect(waves.next()).toBe(level.waves[1]);
    expect(waves.next()).toBeNull();
    expect(waves.number).toBe(2);
  });

  it('is not cleared while enemies are still waiting to spawn', () => {
    const waves = new WaveManager(level);
    waves.next();
    waves.spawned();
    waves.killed();
    expect(waves.isCleared).toBe(false);
  });

  it('is cleared once everything spawned and died', () => {
    const waves = new WaveManager(level);
    waves.next();
    waves.spawned();
    waves.spawned();
    waves.killed();
    waves.killed();
    expect(waves.isCleared).toBe(true);
  });
});
