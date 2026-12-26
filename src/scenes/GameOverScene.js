import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/config.js';
import { getHighScore, submitScore } from '../core/storage.js';
import { addText } from '../core/text.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create({ score = 0, level = 1 }) {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const isRecord = submitScore(score);

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.8);
    addText(this, cx, cy - 80, 'GAME OVER', 32, '#ff2222', {
      stroke: '#000000',
      strokeThickness: 6,
    });
    addText(this, cx, cy - 20, `SCORE: ${score}`, 14);
    addText(this, cx, cy + 14, `REACHED LEVEL ${level}`, 10, '#888888');
    addText(this, cx, cy + 40, isRecord ? 'NEW BEST!' : `BEST: ${getHighScore()}`, 10, '#ffdd00');
    const retry = addText(this, cx, cy + 84, '[ CLICK TO RETRY ]', 12, '#00e5ff');
    this.tweens.add({ targets: retry, alpha: 0, duration: 500, yoyo: true, repeat: -1 });

    // Short delay so keys still held from the fight do not skip this screen.
    this.time.delayedCall(800, () => {
      const restart = () => this.scene.start('MenuScene');
      this.input.keyboard.once('keydown', restart);
      this.input.once('pointerdown', restart);
    });
  }
}
