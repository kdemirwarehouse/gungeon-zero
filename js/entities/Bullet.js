class Bullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'bullet');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setActive(false).setVisible(false);
    this.body.setCircle(4);
    this.speed = 620;
    this.lifespan = 0;
  }

  fire(x, y, angle) {
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.lifespan = 1200;
    this.setRotation(angle);
    this.scene.physics.velocityFromAngle(
      Phaser.Math.RadToDeg(angle),
      this.speed,
      this.body.velocity
    );
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.lifespan -= delta;
    if (this.lifespan <= 0 || !this.scene.physics.world.bounds.contains(this.x, this.y)) {
      this.kill();
    }
  }

  kill() {
    this.setActive(false).setVisible(false);
    this.body.setVelocity(0, 0);
  }
}

class BulletGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene) {
    super(scene.physics.world, scene, {
      classType: Bullet,
      maxSize: 40,
      runChildUpdate: true
    });
  }

  fireBullet(x, y, angle) {
    const bullet = this.get(x, y, 'bullet');
    if (bullet) bullet.fire(x, y, angle);
    return bullet;
  }
}
