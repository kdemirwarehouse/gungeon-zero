import Phaser from 'phaser';
import { PLAYER, GAME_WIDTH, GAME_HEIGHT } from '../core/config.js';
import { GameEvents } from '../core/events.js';
import { playSound } from '../core/sfx.js';

const KEY_MAP = {
  up: 'UP',
  down: 'DOWN',
  left: 'LEFT',
  right: 'RIGHT',
  w: 'W',
  a: 'A',
  s: 'S',
  d: 'D',
  shift: 'SHIFT',
  space: 'SPACE',
};

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);

    this.bodySprite = scene.add.sprite(0, 0, 'player_body').setScale(1.1);
    this.gunSprite = scene.add.sprite(14, 0, 'player_gun').setOrigin(0, 0.5);
    this.muzzle = scene.add.sprite(34, 0, 'muzzle_flash').setAlpha(0);
    this.add([this.bodySprite, this.gunSprite, this.muzzle]);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setCircle(13, -13, -13);
    this.setDepth(10);

    this.hp = PLAYER.maxHp;
    this.maxHp = PLAYER.maxHp;
    this.isAlive = true;
    this.fireCooldown = 0;
    this.dashCooldown = 0;
    this.dashTime = 0;
    this.knockbackTime = 0;
    this.invulnerableTime = 0;
    this._bobTime = 0;

    this.keys = scene.input.keyboard.addKeys(KEY_MAP);
  }

  /** @param {{move:{x:number,y:number}, aim:number, fire:boolean, dash:boolean}} intent */
  update(delta, intent) {
    if (!this.isAlive) return;

    this.fireCooldown -= delta;
    this.dashCooldown -= delta;
    this.dashTime -= delta;
    this.knockbackTime -= delta;
    this.invulnerableTime -= delta;

    this.setRotation(intent.aim);
    this._move(intent);
    this._bob(delta);

    if (intent.fire && this.fireCooldown <= 0) this.shoot();

    this.x = Phaser.Math.Clamp(this.x, 16, GAME_WIDTH - 16);
    this.y = Phaser.Math.Clamp(this.y, 16, GAME_HEIGHT - 16);
    this.setAlpha(this.dashTime > 0 ? 0.5 : 1);
  }

  _move({ move, dash }) {
    // While dashing or knocked back, the current velocity must not be overwritten.
    if (this.dashTime > 0 || this.knockbackTime > 0) return;

    const direction = new Phaser.Math.Vector2(move.x, move.y);
    if (direction.length() > 1) direction.normalize();

    if (dash && this.dashCooldown <= 0 && direction.lengthSq() > 0) {
      direction.normalize().scale(PLAYER.dashSpeed);
      this.dashTime = PLAYER.dashDuration;
      this.dashCooldown = PLAYER.dashCooldown;
      playSound('dash');
    } else {
      direction.scale(PLAYER.speed);
    }
    this.body.setVelocity(direction.x, direction.y);
  }

  _bob(delta) {
    const moving = this.body.velocity.lengthSq() > 0;
    this._bobTime = moving ? this._bobTime + delta * 0.008 : 0;
    this.bodySprite.setScale(1.1 + Math.sin(this._bobTime * 10) * 0.05);
  }

  shoot() {
    // Bullets start at the player centre (hidden under the sprite), so that even the
    // smallest enemy standing on the player can be hit.
    this.scene.bulletGroup.fireBullet(this.x, this.y, this.rotation);
    this.fireCooldown = PLAYER.fireRate;
    playSound('shoot');

    this.muzzle.setAlpha(1);
    this.scene.tweens.add({ targets: this.muzzle, alpha: 0, duration: 80 });
    this.gunSprite.setX(10);
    this.scene.tweens.add({ targets: this.gunSprite, x: 14, duration: 80, ease: 'Back.Out' });
  }

  get isInvulnerable() {
    return this.dashTime > 0 || this.invulnerableTime > 0;
  }

  /** Returns true when the damage was actually applied. */
  takeDamage(amount, fromX, fromY) {
    if (!this.isAlive || this.isInvulnerable) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnerableTime = PLAYER.invulnerableAfterHit;
    this.knockbackTime = PLAYER.knockbackDuration;
    const angle = Phaser.Math.Angle.Between(fromX, fromY, this.x, this.y);
    this.body.setVelocity(Math.cos(angle) * 280, Math.sin(angle) * 280);

    GameEvents.emit('playerHit', this.hp, this.maxHp);
    playSound('hurt');
    this.scene.cameras.main.shake(150, 0.012);
    this.bodySprite.setTintFill(0xff0000);
    this.scene.time.delayedCall(120, () => this.active && this.bodySprite.clearTint());

    if (this.hp <= 0) this.die();
    return true;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    GameEvents.emit('playerHit', this.hp, this.maxHp);
  }

  die() {
    this.isAlive = false;
    this.body.setVelocity(0, 0);
    this.scene.events.emit('playerDied');
  }
}
