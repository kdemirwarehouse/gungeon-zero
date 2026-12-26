import Phaser from 'phaser';

export class Bullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'bullet') {
    super(scene, x, y, texture);
    this.lifespan = 0;
    this.damage = 0;
  }

  fire(x, y, angle, { speed, lifespan, damage }) {
    this.enableBody(true, x, y, true, true);
    this.body.setCircle(this.width / 2);
    this.lifespan = lifespan;
    this.damage = damage;
    this.setRotation(angle);
    this.scene.physics.velocityFromRotation(angle, speed, this.body.velocity);
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.lifespan -= delta;
    if (this.lifespan <= 0 || !this.scene.physics.world.bounds.contains(this.x, this.y)) {
      this.kill();
    }
  }

  kill() {
    this.disableBody(true, true);
  }
}

/** Fixed-size pool: bullets are recycled instead of created and destroyed. */
export class BulletGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene, { texture, maxSize, speed, lifespan, damage }) {
    super(scene.physics.world, scene, { classType: Bullet, maxSize, defaultKey: texture });
    this.shot = { speed, lifespan, damage };
  }

  fireBullet(x, y, angle) {
    const bullet = this.get(x, y);
    bullet?.fire(x, y, angle, this.shot);
    return bullet;
  }
}
