import Phaser from 'phaser';
import { FONT, GAME_WIDTH, LEVELS, PLAYER } from '../core/config.js';
import { GameEvents } from '../core/events.js';

const PAD = 14;

export class HUDScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HUDScene' });
  }

  create({ level, score, hp }) {
    const style = (color) => ({ fontFamily: FONT, fontSize: '9px', color });

    this.add.text(PAD, PAD, 'HP', style('#ff4444'));
    this.add
      .graphics()
      .fillStyle(0x333333)
      .fillRect(PAD + 26, PAD, 120, 12);
    this.hpFill = this.add.graphics();
    this.scoreText = this.add.text(GAME_WIDTH - PAD, PAD, '', style('#00e5ff')).setOrigin(1, 0);
    this.waveText = this.add.text(GAME_WIDTH / 2, PAD, '', style('#ffffff')).setOrigin(0.5, 0);

    this._drawHp(hp, PLAYER.maxHp);
    this._drawScore(score);
    this._drawWave(level, 1, LEVELS[level - 1].waves.length);

    GameEvents.on('playerHit', this._drawHp, this);
    GameEvents.on('scoreUpdate', this._drawScore, this);
    GameEvents.on('waveUpdate', this._drawWave, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      GameEvents.off('playerHit', this._drawHp, this);
      GameEvents.off('scoreUpdate', this._drawScore, this);
      GameEvents.off('waveUpdate', this._drawWave, this);
    });
  }

  _drawHp(hp, max) {
    const ratio = hp / max;
    const color = ratio > 0.5 ? 0x00cc44 : ratio > 0.25 ? 0xffaa00 : 0xff2222;
    this.hpFill
      .clear()
      .fillStyle(color)
      .fillRect(PAD + 26, PAD, 120 * ratio, 12);
  }

  _drawScore(score) {
    this.scoreText.setText(`SCORE: ${score}`);
  }

  _drawWave(level, wave, total) {
    this.waveText.setText(`LVL ${level}  WAVE ${wave}/${total}`);
  }
}
