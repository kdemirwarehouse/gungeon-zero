import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/config.js';
import { addText } from '../core/text.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);
    addText(this, cx, cy - 30, 'PAUSED', 28, '#00e5ff');
    addText(this, cx, cy + 30, 'P / ESC / CLICK TO RESUME', 10, '#aaaaaa');

    const resume = () => {
      this.scene.resume('GameScene');
      this.scene.stop();
    };
    this.input.keyboard.once('keydown-P', resume);
    this.input.keyboard.once('keydown-ESC', resume);
    this.input.once('pointerdown', resume);
  }
}
