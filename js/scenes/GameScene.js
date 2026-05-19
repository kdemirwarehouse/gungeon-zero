class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init(data) {
    this.currentLevel     = data.level || 1;
    this.score            = data.score || 0;
    this.currentWave      = 0;
    this._spawnTimer      = null;
    this._toSpawn         = 0;   // enemies left to spawn this wave
    this._waveTransition  = false;
  }

  create() {
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'grid').setAlpha(0.25).setDepth(0);

    this.bulletGroup = new BulletGroup(this);
    this.enemyGroup  = new EnemyGroup(this);
    this.healthPacks = this.physics.add.staticGroup();

    this.player = new Player(this, GAME_WIDTH / 2, GAME_HEIGHT / 2);

    // One emitter per color (Phaser 3.60 API)
    const emitterCfg = (color) => ({
      tint: color,
      speed: { min: 60, max: 220 },
      scale: { start: 1.2, end: 0 },
      lifespan: { min: 200, max: 500 },
      quantity: 0,
      emitting: false
    });
    this.emitters = {
      basic:  this.add.particles(0, 0, 'particle', emitterCfg(0xe84040)),
      fast:   this.add.particles(0, 0, 'particle', emitterCfg(0xff8c00)),
      tank:   this.add.particles(0, 0, 'particle', emitterCfg(0x8844cc)),
      boss:   this.add.particles(0, 0, 'particle', emitterCfg(0xcc2222)),
      player: this.add.particles(0, 0, 'particle', emitterCfg(0x3a7bd5))
    };

    this.physics.add.overlap(
      this.bulletGroup, this.enemyGroup,
      this._onBulletHitEnemy, null, this
    );
    this.physics.add.overlap(
      this.player, this.enemyGroup,
      this._onEnemyHitPlayer, null, this
    );
    this.physics.add.overlap(
      this.player, this.healthPacks,
      this._onPickupHealth, null, this
    );

    this.events.on('enemyDied',  this._onEnemyDied,  this);
    this.events.on('playerDied', this._onPlayerDied, this);

    this.cameras.main.fadeIn(400, 0, 0, 0);

    if (!this.scene.isActive('HUDScene')) {
      this.scene.launch('HUDScene');
    }

    this._startNextWave();

    const levelData = LEVELS[this.currentLevel - 1];
    GameEvents.emit('waveUpdate', this.currentLevel, this.currentWave, levelData.waves.length);
    GameEvents.emit('playerHit', this.player.hp, this.player.maxHp);
    GameEvents.emit('scoreUpdate', this.score);
  }

  update(time, delta) {
    if (!this.player.isAlive) return;
    this.player.update(time, delta);
    this.enemyGroup.chasePlayer(this.player);
    this.enemyGroup.getChildren().forEach(e => {
      if (e.active && !e.isDead) e.update(time, delta);
    });
  }

  // ── Wave / Level management ──────────────────────────────────────────────

  _aliveEnemyCount() {
    return this.enemyGroup.getChildren().filter(e => e.active && !e.isDead).length;
  }

  _startNextWave() {
    if (this._spawnTimer) { this._spawnTimer.remove(); this._spawnTimer = null; }
    this._waveTransition = false;

    const levelData = LEVELS[this.currentLevel - 1];
    if (!levelData) return;

    this.currentWave++;
    if (this.currentWave > levelData.waves.length) return;

    const wave = levelData.waves[this.currentWave - 1];
    this._toSpawn = wave.count;

    GameEvents.emit('waveUpdate', this.currentLevel, this.currentWave, levelData.waves.length);

    if (wave.spawnInterval === 0) {
      // Spawn all immediately (boss wave)
      wave.types.forEach(t => this.enemyGroup.spawn(t));
      this._toSpawn = 0;
    } else {
      let spawned = 0;
      this._spawnTimer = this.time.addEvent({
        delay: wave.spawnInterval,
        repeat: wave.count - 1,
        callback: () => {
          const type = Phaser.Math.RND.pick(wave.types);
          this.enemyGroup.spawn(type);
          spawned++;
          this._toSpawn--;
          // After last spawn, check if wave is already clear
          if (this._toSpawn <= 0 && this._aliveEnemyCount() === 0) {
            this._tryCompleteWave();
          }
        }
      });
    }
  }

  _onEnemyDied(enemy) {
    const emitter = this.emitters[enemy.enemyType] || this.emitters.basic;
    emitter.setPosition(enemy.x, enemy.y);
    emitter.explode(enemy.enemyType === 'boss' ? 20 : 8);

    this.score += enemy.stats.score;
    GameEvents.emit('scoreUpdate', this.score);

    if (Math.random() < 0.2 && enemy.enemyType !== 'boss') {
      this._dropHealthPack(enemy.x, enemy.y);
    }

    // Only check completion once all spawns are done
    if (this._toSpawn <= 0) {
      this._tryCompleteWave();
    }
  }

  _tryCompleteWave() {
    if (this._waveTransition) return;
    // Small delay to let physics settle, then count truly
    this.time.delayedCall(250, () => {
      if (this._aliveEnemyCount() > 0 || this._toSpawn > 0) return;
      this._waveTransition = true;
      this._advanceWave();
    });
  }

  _advanceWave() {
    const levelData = LEVELS[this.currentLevel - 1];
    if (this.currentWave < levelData.waves.length) {
      this.time.delayedCall(1200, () => this._startNextWave());
    } else {
      this.time.delayedCall(600, () => this._levelComplete());
    }
  }

  _levelComplete() {
    const nextLevel  = this.currentLevel + 1;
    const isVictory  = nextLevel > LEVELS.length;

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('HUDScene');
      this.scene.stop('GameScene');
      this.scene.start('LevelUpScene', { nextLevel, score: this.score, isVictory });
    });
  }

  // ── Collision callbacks ──────────────────────────────────────────────────

  _onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active || enemy.isDead) return;
    bullet.kill();
    enemy.takeDamage(10);
  }

  _onEnemyHitPlayer(player, enemy) {
    if (!enemy.active || enemy.isDead || !player.isAlive) return;
    const now = this.time.now;
    if (enemy._contactCooldown && now < enemy._contactCooldown) return;
    enemy._contactCooldown = now + 800;
    player.takeDamage(enemy.stats.damage);
    // Knock player back
    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, player.x, player.y);
    player.body.setVelocity(Math.cos(angle) * 280, Math.sin(angle) * 280);
  }

  _onPickupHealth(player, pack) {
    if (!pack.active) return;
    pack.destroy();
    player.heal(25);
    const txt = this.add.text(player.x, player.y - 20, '+25 HP', {
      fontFamily: "'Press Start 2P'",
      fontSize: '10px', color: '#00ff66'
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({
      targets: txt, y: txt.y - 30, alpha: 0, duration: 800,
      onComplete: () => txt.destroy()
    });
  }

  _dropHealthPack(x, y) {
    const pack = this.healthPacks.create(x, y, 'health_pack');
    pack.setDepth(2);
    this.time.delayedCall(8000, () => { if (pack.active) pack.destroy(); });
  }

  // ── Death ────────────────────────────────────────────────────────────────

  _onPlayerDied() {
    this.emitters.player.setPosition(this.player.x, this.player.y);
    this.emitters.player.explode(24);

    this.cameras.main.fadeOut(600, 100, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('HUDScene');
      this.scene.stop('GameScene');
      this.scene.start('GameOverScene', { score: this.score, level: this.currentLevel });
    });
  }
}
