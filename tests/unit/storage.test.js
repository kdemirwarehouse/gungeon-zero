import { describe, expect, it } from 'vitest';
import { getHighScore, isMuted, setMuted, submitScore } from '../../src/core/storage.js';

const memoryStore = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};

const brokenStore = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('storage', () => {
  it('keeps only the best score', () => {
    const store = memoryStore();
    expect(submitScore(500, store)).toBe(true);
    expect(submitScore(200, store)).toBe(false);
    expect(getHighScore(store)).toBe(500);
  });

  it('remembers the mute setting', () => {
    const store = memoryStore();
    setMuted(true, store);
    expect(isMuted(store)).toBe(true);
  });

  it('does not crash when storage is unavailable', () => {
    expect(getHighScore(brokenStore)).toBe(0);
    expect(() => submitScore(10, brokenStore)).not.toThrow();
  });
});
