class HUDScene extends Phaser.Scene {
  constructor() { super({ key: 'HUDScene' }); }

  create() {
    const pad = 14;

    // Health label
    this.add.text(pad, pad, 'HP', {
      fontFamily: "'Press Start 2P'",
      fontSize: '9px', color: '#ff4444'
    });

    // Health bar background
    this.add.graphics().fillStyle(0x333333).fillRect(pad + 26, pad, 120, 12);

    // Health bar fill (updated dynamically)
    this.hpFill = this.add.graphics();
    this._drawHP(100, 100);

    // Score
    this.scoreTxt = this.add.text(GAME_WIDTH - pad, pad, 'SCORE: 0', {
      fontFamily: "'Press Start 2P'",
      fontSize: '9px', color: '#00e5ff'
    }).setOrigin(1, 0);

    // Level / Wave — center-top
    this.waveTxt = this.add.text(GAME_WIDTH / 2, pad, 'LVL 1  WAVE 1/3', {
      fontFamily: "'Press Start 2P'",
      fontSize: '9px', color: '#ffffff'
    }).setOrigin(0.5, 0);

    // Listen to game events
    GameEvents.on('playerHit',  (hp, max) => this._drawHP(hp, max), this);
    GameEvents.on('scoreUpdate', score    => this._drawScore(score),  this);
    GameEvents.on('waveUpdate', (lvl, wave, total) => this._drawWave(lvl, wave, total), this);

    // Cleanup listeners when this scene shuts down
    this.events.on('shutdown', () => {
      GameEvents.off('playerHit',   null, this);
      GameEvents.off('scoreUpdate', null, this);
      GameEvents.off('waveUpdate',  null, this);
    });
  }

  _drawHP(hp, max) {
    const pad = 14;
    this.hpFill.clear();
    const ratio = hp / max;
    const col = ratio > 0.5 ? 0x00cc44 : ratio > 0.25 ? 0xffaa00 : 0xff2222;
    this.hpFill.fillStyle(col);
    this.hpFill.fillRect(pad + 26, pad, 120 * ratio, 12);
  }

  _drawScore(score) {
    this.scoreTxt.setText('SCORE: ' + score);
  }

  _drawWave(lvl, wave, total) {
    this.waveTxt.setText('LVL ' + lvl + '  WAVE ' + wave + '/' + total);
  }
}
