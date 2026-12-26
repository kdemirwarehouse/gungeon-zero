import Phaser from 'phaser';
import { ENEMY_STATS, GAME_WIDTH, GAME_HEIGHT } from '../core/config.js';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type) {
    const stats = ENEMY_STATS[type];
    super(scene, x, y, stats.texture);
    this.enemyType = type;
    this.stats = stats;
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.isDead = false;
    this.contactCooldownUntil = 0;
    this._wobbleTime = Math.random() * Math.PI * 2;
    this._wobbleSpeed = type === 'fast' ? 5 : type === 'boss' ? 1.5 : 3;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const radius = stats.size;
    this.body.setCircle(radius, this.width / 2 - radius, this.height / 2 - radius);
    this.setDepth(5);
    this._hpBar = scene.add.graphics().setDepth(6);
  }

  tick(delta) {
    this._wobbleTime += delta * 0.001 * this._wobbleSpeed;
    this.setRotation(
      this.enemyType === 'boss' ? this._wobbleTime * 0.3 : Math.sin(this._wobbleTime) * 0.25,
    );
    this._drawHpBar();
  }

  _drawHpBar() {
    const bar = this._hpBar.clear();
    const width = this.width;
    const ratio = Math.max(0, this.hp / this.maxHp);
    const x = this.x - width / 2;
    const y = this.y - this.height / 2 - 8;
    bar.fillStyle(0x222222, 0.8).fillRect(x, y, width, 4);
    const color = ratio > 0.5 ? 0x00ff66 : ratio > 0.25 ? 0xffaa00 : 0xff2222;
    bar.fillStyle(color).fillRect(x, y, width * ratio, 4);
  }

  takeDamage(amount) {
    if (this.isDead) return;
    this.hp -= amount;

    if (this.hp <= 0) {
      this.die();
      return;
    }
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => this.active && this.clearTint());
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this.scene.events.emit('enemyDied', this);
    this.destroy();
  }

  destroy(fromScene) {
    this._hpBar?.destroy();
    this._hpBar = null;
    super.destroy(fromScene);
  }
}

export class EnemyGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene) {
    super(scene.physics.world, scene);
  }

  spawn(type) {
    const { x, y } = edgePosition();
    const enemy = new Enemy(this.scene, x, y, type);
    this.add(enemy);
    return enemy;
  }

  updateAll(delta, target) {
    for (const enemy of this.getChildren()) {
      this.scene.physics.moveToObject(enemy, target, enemy.stats.speed);
      enemy.tick(delta);
    }
  }

  nearest(x, y) {
    return this.scene.physics.closest({ x, y }, this.getChildren());
  }
}

function edgePosition() {
  const x = Phaser.Math.Between(0, GAME_WIDTH);
  const y = Phaser.Math.Between(0, GAME_HEIGHT);
  return Phaser.Utils.Array.GetRandom([
    { x, y: -30 },
    { x: GAME_WIDTH + 30, y },
    { x, y: GAME_HEIGHT + 30 },
    { x: -30, y },
  ]);
}
