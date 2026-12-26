/**
 * Pure wave/level bookkeeping with no Phaser dependency, so it can be unit tested.
 * The scene owns timers and sprites; this class only answers "what happens next?".
 */
export class WaveManager {
  /** @param {{waves: {count:number, types:string[], spawnInterval:number}[]}} level */
  constructor(level) {
    this.waves = level.waves;
    this.index = -1;
    this.pending = 0;
    this.alive = 0;
  }

  get total() {
    return this.waves.length;
  }

  /** 1-based number of the current wave. */
  get number() {
    return this.index + 1;
  }

  get current() {
    return this.waves[this.index];
  }

  /** Moves to the next wave. Returns it, or null when the level is finished. */
  next() {
    if (this.index + 1 >= this.waves.length) return null;
    this.index += 1;
    this.pending = this.current.count;
    return this.current;
  }

  spawned() {
    this.pending = Math.max(0, this.pending - 1);
    this.alive += 1;
  }

  killed() {
    this.alive = Math.max(0, this.alive - 1);
  }

  get isCleared() {
    return this.index >= 0 && this.pending === 0 && this.alive === 0;
  }
}
