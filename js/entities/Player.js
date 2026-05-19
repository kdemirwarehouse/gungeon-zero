class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    this.scene = scene;

    // Body sprite
    this.body_sprite = scene.add.sprite(0, 0, 'player_body').setOrigin(0.5);
    this.body_sprite.setScale(1.1);

    // Gun sprite — offset to the right, pivots around player center
    this.gun_sprite = scene.add.sprite(14, 0, 'player_gun').setOrigin(0, 0.5);

    // Muzzle flash
    this.muzzle = scene.add.sprite(34, 0, 'muzzle_flash').setOrigin(0.5).setAlpha(0);

    this.add([this.body_sprite, this.gun_sprite, this.muzzle]);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setCircle(13, -13, -13);
    this.setDepth(10);

    // Stats
    this.hp = 100;
    this.maxHp = 100;
    this.speed = 200;
    this.fireCooldown = 0;
    this.fireRate = 150;
    this.isAlive = true;
    this._bobTime = 0;
    this._isMoving = false;

    // Controls
    this.cursors = scene.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D
    });

    // Shoot on click / hold
    scene.input.on('pointerdown', () => { this._mouseDown = true; });
    scene.input.on('pointerup',   () => { this._mouseDown = false; });
    this._mouseDown = false;
  }

  update(time, delta) {
    if (!this.isAlive) return;

    this._move(delta);
    this._aim();
    this._bob(delta);

    if (this._mouseDown && this.fireCooldown <= 0) {
      this.shoot();
    }
    if (this.fireCooldown > 0) this.fireCooldown -= delta;
  }

  _move(delta) {
    const k = this.cursors;
    let vx = 0, vy = 0;

    if (k.left.isDown  || k.a.isDown)  vx = -this.speed;
    if (k.right.isDown || k.d.isDown)  vx =  this.speed;
    if (k.up.isDown    || k.w.isDown)  vy = -this.speed;
    if (k.down.isDown  || k.s.isDown)  vy =  this.speed;

    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    this.body.setVelocity(vx, vy);
    this._isMoving = vx !== 0 || vy !== 0;

    // Clamp to screen
    this.x = Phaser.Math.Clamp(this.x, 16, GAME_WIDTH  - 16);
    this.y = Phaser.Math.Clamp(this.y, 16, GAME_HEIGHT - 16);
  }

  _aim() {
    const ptr = this.scene.input.activePointer;
    const angle = Phaser.Math.Angle.Between(this.x, this.y, ptr.x, ptr.y);
    this.setRotation(angle);
  }

  _bob(delta) {
    if (!this._isMoving) {
      this.body_sprite.setScale(1.1);
      return;
    }
    this._bobTime += delta * 0.008;
    const bob = 1.1 + Math.sin(this._bobTime * 10) * 0.05;
    this.body_sprite.setScale(bob);
  }

  shoot() {
    if (!this.isAlive) return;
    const angle = this.rotation;
    // Gun tip position in world space
    const gunLen = 34;
    const bx = this.x + Math.cos(angle) * gunLen;
    const by = this.y + Math.sin(angle) * gunLen;

    this.scene.bulletGroup.fireBullet(bx, by, angle);
    this.fireCooldown = this.fireRate;

    // Muzzle flash
    this.muzzle.setAlpha(1);
    this.scene.tweens.add({
      targets: this.muzzle,
      alpha: 0,
      duration: 80,
      ease: 'Linear'
    });

    // Gun recoil
    this.gun_sprite.setX(10);
    this.scene.tweens.add({
      targets: this.gun_sprite,
      x: 14,
      duration: 80,
      ease: 'Back.Out'
    });
  }

  takeDamage(amount) {
    if (!this.isAlive) return;
    this.hp = Math.max(0, this.hp - amount);
    GameEvents.emit('playerHit', this.hp, this.maxHp);

    this.scene.cameras.main.shake(150, 0.012);

    // Flash red
    this.body_sprite.setTintFill(0xff0000);
    this.scene.time.delayedCall(120, () => {
      if (this.isAlive) this.body_sprite.clearTint();
    });

    if (this.hp <= 0) this.die();
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    GameEvents.emit('playerHit', this.hp, this.maxHp);
  }

  die() {
    this.isAlive = false;
    this.body.setVelocity(0, 0);
    // Slow-mo then game over
    this.scene.time.timeScale = 0.2;
    this.scene.time.delayedCall(700, () => {
      this.scene.time.timeScale = 1;
      this.scene.events.emit('playerDied');
    });
  }
}
