import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../core/config.js';
import { getHighScore } from '../core/storage.js';
import { soundMuted, toggleMute } from '../core/sfx.js';
import { addText } from '../core/text.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.image(cx, cy, 'grid').setAlpha(0.4);
    this._makeStars();

    addText(this, cx, cy - 150, 'GUNGEON', 48, '#00e5ff', {
      stroke: '#003355',
      strokeThickness: 8,
    });
    addText(this, cx, cy - 90, 'ZERO', 48, '#ff4444', { stroke: '#330000', strokeThickness: 8 });

    const start = addText(this, cx, cy, 'PRESS START', 16);
    this.tweens.add({ targets: start, alpha: 0, duration: 500, yoyo: true, repeat: -1 });

    const hints = [
      '[ WASD / ARROWS ] MOVE',
      '[ MOUSE ] AIM & SHOOT',
      '[ SHIFT / SPACE ] DASH',
      '[ P / ESC ] PAUSE',
    ];
    hints.forEach((hint, i) => addText(this, cx, cy + 70 + i * 22, hint, 9, '#888888'));

    const mute = addText(this, cx, cy + 180, '', 9, '#00e5ff');
    const showMute = () => mute.setText(`[ M ] SOUND: ${soundMuted() ? 'OFF' : 'ON'}`);
    showMute();
    this.input.keyboard.on('keydown-M', () => {
      toggleMute();
      showMute();
    });

    addText(this, cx, 30, `BEST: ${getHighScore()}`, 10, '#ffdd00');
    addText(this, cx, GAME_HEIGHT - 24, 'A RETRO TOP-DOWN SHOOTER', 7, '#444466');

    this._starting = false;
    this.input.keyboard.once('keydown-ENTER', () => this._startGame());
    this.input.keyboard.once('keydown-SPACE', () => this._startGame());
    this.input.once('pointerdown', () => this._startGame());
  }

  _startGame() {
    if (this._starting) return;
    this._starting = true;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene', { level: 1, score: 0 });
    });
  }

  _makeStars() {
    for (let i = 0; i < 80; i++) {
      const color = Phaser.Math.RND.pick([0xffffff, 0x00e5ff, 0xff4444, 0xffff00]);
      const star = this.add.circle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        Phaser.Math.FloatBetween(0.5, 2),
        color,
        Phaser.Math.FloatBetween(0.2, 0.9),
      );
      this.tweens.add({
        targets: star,
        alpha: 0,
        duration: Phaser.Math.Between(800, 2500),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }
  }
}
