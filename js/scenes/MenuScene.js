class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Background grid
    this.add.image(cx, cy, 'grid').setAlpha(0.4);

    // Drifting star particles
    this._makeStars();

    // Title
    this.add.text(cx, cy - 130, 'GUNGEON', {
      fontFamily: "'Press Start 2P'",
      fontSize: '48px',
      color: '#00e5ff',
      stroke: '#003355',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(cx, cy - 70, 'ZERO', {
      fontFamily: "'Press Start 2P'",
      fontSize: '48px',
      color: '#ff4444',
      stroke: '#330000',
      strokeThickness: 8
    }).setOrigin(0.5);

    // Blinking "PRESS START"
    const startText = this.add.text(cx, cy + 20, 'PRESS START', {
      fontFamily: "'Press Start 2P'",
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped'
    });

    // Controls hint
    this.add.text(cx, cy + 100, '[ ARROW KEYS ] MOVE', {
      fontFamily: "'Press Start 2P'",
      fontSize: '9px',
      color: '#888888'
    }).setOrigin(0.5);
    this.add.text(cx, cy + 120, '[ MOUSE ] AIM & SHOOT', {
      fontFamily: "'Press Start 2P'",
      fontSize: '9px',
      color: '#888888'
    }).setOrigin(0.5);

    // Version / subtitle
    this.add.text(cx, GAME_HEIGHT - 24, 'A RETRO TOP-DOWN SHOOTER', {
      fontFamily: "'Press Start 2P'",
      fontSize: '7px',
      color: '#444466'
    }).setOrigin(0.5);

    // Start on Enter or click
    this.input.keyboard.once('keydown-ENTER', () => this._startGame());
    this.input.keyboard.once('keydown-SPACE', () => this._startGame());
    this.input.once('pointerdown', () => this._startGame());
  }

  _startGame() {
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene', { level: 1, score: 0 });
    });
  }

  _makeStars() {
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH);
      const y = Phaser.Math.Between(0, GAME_HEIGHT);
      const r = Phaser.Math.FloatBetween(0.5, 2);
      const alpha = Phaser.Math.FloatBetween(0.2, 0.9);
      const color = Phaser.Math.RND.pick([0xffffff, 0x00e5ff, 0xff4444, 0xffff00]);
      const star = this.add.graphics();
      star.fillStyle(color, alpha);
      star.fillCircle(x, y, r);

      // Twinkle
      this.tweens.add({
        targets: star,
        alpha: 0,
        duration: Phaser.Math.Between(800, 2500),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000)
      });
    }
  }
}
