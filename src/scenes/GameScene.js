import Phaser from 'phaser';
import {
  BOSS_ATTACK,
  GAME_HEIGHT,
  GAME_WIDTH,
  HEALTH_PACK,
  LEVELS,
  PLAYER,
} from '../core/config.js';
import { GameEvents } from '../core/events.js';
import { playSound, toggleMute } from '../core/sfx.js';
import { addText } from '../core/text.js';
import { WaveManager } from '../core/WaveManager.js';
import { BulletGroup } from '../entities/Bullet.js';
import { Controls } from '../entities/Controls.js';
import { EnemyGroup } from '../entities/Enemy.js';
import { Player } from '../entities/Player.js';

const PARTICLE_COLORS = {
  basic: 0xe84040,
  fast: 0xff8c00,
  tank: 0x8844cc,
  boss: 0xcc2222,
  player: 0x3a7bd5,
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init({ level = 1, score = 0 } = {}) {
    this.currentLevel = level;
    this.score = score;
    this.isOver = false;
  }

  create() {
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'grid').setAlpha(0.25);

    this.waves = new WaveManager(LEVELS[this.currentLevel - 1]);
    this.bulletGroup = new BulletGroup(this, {
      texture: 'bullet',
      maxSize: 40,
      speed: 620,
      lifespan: 1200,
      damage: PLAYER.bulletDamage,
    });
    this.enemyBullets = new BulletGroup(this, {
      texture: 'enemy_bullet',
      maxSize: 80,
      speed: BOSS_ATTACK.speed,
      lifespan: 6000,
      damage: BOSS_ATTACK.damage,
    });
    this.enemyGroup = new EnemyGroup(this);
    this.healthPacks = this.physics.add.staticGroup();
    this.player = new Player(this, GAME_WIDTH / 2, GAME_HEIGHT / 2);
    this.controls = new Controls(this);
    this.emitters = this._createEmitters();

    this.physics.add.overlap(this.bulletGroup, this.enemyGroup, this._onBulletHitEnemy, null, this);
    this.physics.add.overlap(this.player, this.enemyGroup, this._onEnemyHitPlayer, null, this);
    this.physics.add.overlap(this.player, this.enemyBullets, this._onPlayerShot, null, this);
    this.physics.add.overlap(this.player, this.healthPacks, this._onPickupHealth, null, this);

    // Scene event listeners survive restarts, so they must be removed on shutdown.
    this.events.on('enemyDied', this._onEnemyDied, this);
    this.events.on('playerDied', this._onPlayerDied, this);
    this.input.keyboard.on('keydown-P', this._pause, this);
    this.input.keyboard.on('keydown-ESC', this._pause, this);
    this.input.keyboard.on('keydown-M', toggleMute);
    this.game.events.on(Phaser.Core.Events.BLUR, this._pause, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off('enemyDied', this._onEnemyDied, this);
      this.events.off('playerDied', this._onPlayerDied, this);
      this.input.keyboard.off('keydown-P', this._pause, this);
      this.input.keyboard.off('keydown-ESC', this._pause, this);
      this.input.keyboard.off('keydown-M', toggleMute);
      this.game.events.off(Phaser.Core.Events.BLUR, this._pause, this);
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.scene.launch('HUDScene', {
      level: this.currentLevel,
      score: this.score,
      hp: this.player.hp,
    });
    this._startNextWave();
  }

  update(time, delta) {
    if (!this.player.isAlive) return;
    this.player.update(delta, this.controls.read(this.player, this.enemyGroup));
    this.enemyGroup.updateAll(delta, this.player);
  }

  _createEmitters() {
    return Object.fromEntries(
      Object.entries(PARTICLE_COLORS).map(([name, tint]) => [
        name,
        this.add.particles(0, 0, 'particle', {
          tint,
          speed: { min: 60, max: 220 },
          scale: { start: 1.2, end: 0 },
          lifespan: { min: 200, max: 500 },
          emitting: false,
        }),
      ]),
    );
  }

  _pause() {
    if (this.isOver || !this.scene.isActive()) return;
    this.scene.launch('PauseScene');
    this.scene.pause();
  }

  // ── Waves ────────────────────────────────────────────────────────────────

  _startNextWave() {
    const wave = this.waves.next();
    if (!wave) return;
    GameEvents.emit('waveUpdate', this.currentLevel, this.waves.number, this.waves.total);

    if (wave.spawnInterval === 0) {
      wave.types.forEach((type) => this._spawn(type));
      return;
    }
    this.time.addEvent({
      delay: wave.spawnInterval,
      repeat: wave.count - 1,
      callback: () => this._spawn(Phaser.Math.RND.pick(wave.types)),
    });
  }

  _spawn(type) {
    const enemy = this.enemyGroup.spawn(type);
    this.waves.spawned();
    if (type === 'boss') this._armBoss(enemy);
  }

  _armBoss(boss) {
    let offset = 0;
    const attack = this.time.addEvent({
      delay: BOSS_ATTACK.interval,
      loop: true,
      callback: () => {
        if (boss.isDead) {
          attack.remove();
          return;
        }
        offset += Math.PI / BOSS_ATTACK.bullets;
        for (let i = 0; i < BOSS_ATTACK.bullets; i++) {
          const angle = offset + (i / BOSS_ATTACK.bullets) * Math.PI * 2;
          this.enemyBullets.fireBullet(boss.x, boss.y, angle);
        }
      },
    });
  }

  _onEnemyDied(enemy) {
    const emitter = this.emitters[enemy.enemyType];
    emitter.explode(enemy.enemyType === 'boss' ? 40 : 8, enemy.x, enemy.y);
    playSound('explode');

    this.score += enemy.stats.score;
    GameEvents.emit('scoreUpdate', this.score);

    if (enemy.enemyType !== 'boss' && Math.random() < HEALTH_PACK.dropChance) {
      this._dropHealthPack(enemy.x, enemy.y);
    }

    this.waves.killed();
    if (!this.waves.isCleared) return;
    if (this.waves.number < this.waves.total) {
      this.time.delayedCall(1200, () => this._startNextWave());
    } else {
      this.time.delayedCall(850, () => this._levelComplete());
    }
  }

  _levelComplete() {
    if (this.isOver) return;
    this.isOver = true;
    const nextLevel = this.currentLevel + 1;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('HUDScene');
      this.scene.start('LevelUpScene', {
        nextLevel,
        score: this.score,
        isVictory: nextLevel > LEVELS.length,
      });
    });
  }

  // ── Collisions ───────────────────────────────────────────────────────────

  _onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || enemy.isDead) return;
    bullet.kill();
    playSound('hit');
    enemy.takeDamage(bullet.damage);
  }

  _onEnemyHitPlayer(player, enemy) {
    if (enemy.isDead || this.time.now < enemy.contactCooldownUntil) return;
    if (player.takeDamage(enemy.stats.damage, enemy.x, enemy.y)) {
      enemy.contactCooldownUntil = this.time.now + 800;
    }
  }

  _onPlayerShot(player, bullet) {
    if (!bullet.active) return;
    if (player.takeDamage(bullet.damage, bullet.x, bullet.y)) bullet.kill();
  }

  _onPickupHealth(player, pack) {
    if (!pack.active) return;
    pack.destroy();
    player.heal(HEALTH_PACK.heal);
    playSound('pickup');
    const label = addText(
      this,
      player.x,
      player.y - 20,
      `+${HEALTH_PACK.heal} HP`,
      10,
      '#00ff66',
    ).setDepth(20);
    this.tweens.add({
      targets: label,
      y: label.y - 30,
      alpha: 0,
      duration: 800,
      onComplete: () => label.destroy(),
    });
  }

  _dropHealthPack(x, y) {
    const pack = this.healthPacks.create(x, y, 'health_pack').setDepth(2);
    this.time.delayedCall(HEALTH_PACK.lifetime, () => pack.active && pack.destroy());
  }

  // ── Death ────────────────────────────────────────────────────────────────

  _onPlayerDied() {
    // A stray bullet can still land while the level-clear fade is running.
    if (this.isOver) return;
    this.isOver = true;
    this.emitters.player.explode(24, this.player.x, this.player.y);
    this.player.setVisible(false);
    playSound('gameOver');
    this.cameras.main.fadeOut(900, 100, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('HUDScene');
      this.scene.start('GameOverScene', { score: this.score, level: this.currentLevel });
    });
  }
}
