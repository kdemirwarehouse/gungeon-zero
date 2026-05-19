class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type) {
    const stats = ENEMY_STATS[type];
    super(scene, x, y, stats.texture);
    this.scene = scene;
    this.enemyType = type;
    this.stats = stats;
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.isDead = false;
    this._wobbleTime = Math.random() * Math.PI * 2;
    this._wobbleSpeed = type === 'fast' ? 5 : type === 'boss' ? 1.5 : 3;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const r = stats.size;
    this.body.setCircle(r, this.width / 2 - r, this.height / 2 - r);
    this.setDepth(5);

    // HP bar (drawn as graphics, updated manually)
    this._hpBar = scene.add.graphics();
    this._updateHPBar();
  }

  update(time, delta) {
    if (this.isDead) return;
    this._wobbleTime += delta * 0.001 * this._wobbleSpeed;

    // Wobble rotation
    if (this.enemyType !== 'boss') {
      this.setRotation(Math.sin(this._wobbleTime) * 0.25);
    } else {
      this.setRotation(this._wobbleTime * 0.3);
    }

    this._updateHPBar();
  }

  _updateHPBar() {
    const bar = this._hpBar;
    bar.clear();
    if (this.isDead) return;
    const w = this.width;
    const ratio = this.hp / this.maxHp;
    const bx = this.x - w / 2;
    const by = this.y - this.height / 2 - 8;
    // Background
    bar.fillStyle(0x222222, 0.8);
    bar.fillRect(bx, by, w, 4);
    // Fill
    const col = ratio > 0.5 ? 0x00ff66 : ratio > 0.25 ? 0xffaa00 : 0xff2222;
    bar.fillStyle(col);
    bar.fillRect(bx, by, w * ratio, 4);
  }

  takeDamage(amount) {
    if (this.isDead) return;
    this.hp -= amount;

    // Flash white
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => { if (!this.isDead) this.clearTint(); });

    if (this.hp <= 0) this.die();
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this._hpBar.destroy();
    this.setActive(false).setVisible(false);
    this.body.setVelocity(0, 0);
    this.scene.events.emit('enemyDied', this);
  }

  destroy(fromScene) {
    if (this._hpBar) { this._hpBar.destroy(); this._hpBar = null; }
    super.destroy(fromScene);
  }
}

class EnemyGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene) {
    super(scene.physics.world, scene, { runChildUpdate: true });
    this.scene = scene;
  }

  spawn(type) {
    const { x, y } = this._edgePosition();
    const enemy = new Enemy(this.scene, x, y, type);
    this.add(enemy, true);
    return enemy;
  }

  _edgePosition() {
    const side = Phaser.Math.Between(0, 3);
    const W = GAME_WIDTH, H = GAME_HEIGHT;
    switch (side) {
      case 0: return { x: Phaser.Math.Between(0, W), y: -30 };
      case 1: return { x: W + 30,                    y: Phaser.Math.Between(0, H) };
      case 2: return { x: Phaser.Math.Between(0, W), y: H + 30 };
      case 3: return { x: -30,                        y: Phaser.Math.Between(0, H) };
    }
  }

  chasePlayer(player) {
    this.getChildren().forEach(e => {
      if (!e.active || e.isDead) return;
      this.scene.physics.moveToObject(e, player, e.stats.speed);
    });
  }
}
