import Phaser from 'phaser';

/** Game-wide event bus. GameScene publishes, HUD and audio subscribe. */
export const GameEvents = new Phaser.Events.EventEmitter();
