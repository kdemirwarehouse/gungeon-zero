class GameOverScene extends Phaser.Scene {
  constructor() { super({ key: 'GameOverScene' }); }

  init(data) {
    this.finalScore = data.score || 0;
    this.level      = data.level || 1;
  }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.8);

    this.add.text(cx, cy - 80, 'GAME OVER', {
      fontFamily: "'Press Start 2P'",
      fontSize: '32px',
      color: '#ff2222',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(cx, cy - 20, 'SCORE: ' + this.finalScore, {
      fontFamily: "'Press Start 2P'",
      fontSize: '14px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(cx, cy + 14, 'REACHED LEVEL ' + this.level, {
      fontFamily: "'Press Start 2P'",
      fontSize: '10px',
      color: '#888888'
    }).setOrigin(0.5);

    const restart = this.add.text(cx, cy + 64, '[ CLICK TO RETRY ]', {
      fontFamily: "'Press Start 2P'",
      fontSize: '12px',
      color: '#00e5ff'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({ targets: restart, alpha: 0, duration: 500, yoyo: true, repeat: -1 });

    restart.on('pointerdown', () => this._restart());
    this.input.keyboard.once('keydown', () => this._restart());
  }

  _restart() {
    this.scene.stop('HUDScene');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('GameOverScene');
      this.scene.start('MenuScene');
    });
  }
}
