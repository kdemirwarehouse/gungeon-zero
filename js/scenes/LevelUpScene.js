class LevelUpScene extends Phaser.Scene {
  constructor() { super({ key: 'LevelUpScene' }); }

  init(data) {
    this.nextLevel = data.nextLevel;
    this.score     = data.score;
    this.isVictory = data.isVictory || false;
  }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Dark overlay
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);

    const title = this.isVictory ? 'YOU WIN!' : 'LEVEL CLEAR!';
    const color = this.isVictory ? '#ffdd00' : '#00ff88';

    this.add.text(cx, cy - 60, title, {
      fontFamily: "'Press Start 2P'",
      fontSize: '28px',
      color: color,
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(cx, cy, 'SCORE: ' + this.score, {
      fontFamily: "'Press Start 2P'",
      fontSize: '14px',
      color: '#ffffff'
    }).setOrigin(0.5);

    if (!this.isVictory) {
      this.add.text(cx, cy + 44, 'LEVEL ' + this.nextLevel + '  INCOMING...', {
        fontFamily: "'Press Start 2P'",
        fontSize: '10px',
        color: '#aaaaaa'
      }).setOrigin(0.5);
    } else {
      this.add.text(cx, cy + 44, 'PRESS ANY KEY TO RESTART', {
        fontFamily: "'Press Start 2P'",
        fontSize: '10px',
        color: '#aaaaaa'
      }).setOrigin(0.5);
    }

    if (this.isVictory) {
      this.input.keyboard.once('keydown', () => this._restart());
      this.input.once('pointerdown', () => this._restart());
    } else {
      // Auto-advance after 2.5 s
      this.time.delayedCall(2500, () => {
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.stop('LevelUpScene');
          this.scene.get('GameScene').scene.restart({ level: this.nextLevel, score: this.score });
        });
      });
    }
  }

  _restart() {
    this.scene.stop('LevelUpScene');
    this.scene.stop('HUDScene');
    this.scene.start('MenuScene');
  }
}
