import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/config.js';
import { playSound } from '../core/sfx.js';
import { submitScore } from '../core/storage.js';
import { addText } from '../core/text.js';

export class LevelUpScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelUpScene' });
  }

  create({ nextLevel, score, isVictory }) {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    playSound('levelUp');

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);
    addText(
      this,
      cx,
      cy - 60,
      isVictory ? 'YOU WIN!' : 'LEVEL CLEAR!',
      28,
      isVictory ? '#ffdd00' : '#00ff88',
      { stroke: '#000000', strokeThickness: 6 },
    );
    addText(this, cx, cy, `SCORE: ${score}`, 14);

    if (!isVictory) {
      addText(this, cx, cy + 44, `LEVEL ${nextLevel}  INCOMING...`, 10, '#aaaaaa');
      this.time.delayedCall(2500, () => this.scene.start('GameScene', { level: nextLevel, score }));
      return;
    }

    if (submitScore(score)) addText(this, cx, cy + 30, 'NEW BEST!', 10, '#ffdd00');
    addText(this, cx, cy + 70, 'PRESS ANY KEY TO RESTART', 10, '#aaaaaa');
    // Short delay so keys still held from the fight do not skip this screen.
    this.time.delayedCall(800, () => {
      const restart = () => this.scene.start('MenuScene');
      this.input.keyboard.once('keydown', restart);
      this.input.once('pointerdown', restart);
    });
  }
}
