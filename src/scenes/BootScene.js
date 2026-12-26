import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../core/config.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    this._makePlayerBody();
    this._makePlayerGun();
    this._makeBullet();
    this._makeEnemyBasic();
    this._makeEnemyFast();
    this._makeEnemyTank();
    this._makeEnemyBoss();
    this._makeParticle();
    this._makeMuzzleFlash();
    this._makeHealthPack();
    this._makeGrid();
    this._makeEnemyBullet();
    // Text is drawn to canvas once, so the pixel font has to be ready first.
    const start = () => this.scene.start('MenuScene');
    document.fonts.load("16px 'Press Start 2P'").then(start, start);
  }

  _makePlayerBody() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Shadow
    g.fillStyle(0x000000, 0.4);
    g.fillCircle(18, 20, 13);
    // Body
    g.fillStyle(0x3a7bd5);
    g.fillCircle(16, 16, 13);
    // Highlight
    g.fillStyle(0x5fa3f0);
    g.fillCircle(12, 11, 5);
    // Visor / helmet detail
    g.fillStyle(0x1a2a4a);
    g.fillRect(10, 13, 12, 6);
    g.fillStyle(0x00e5ff, 0.8);
    g.fillRect(11, 14, 10, 4);
    g.generateTexture('player_body', 32, 32);
    g.destroy();
  }

  _makePlayerGun() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x555566);
    g.fillRect(0, 2, 18, 5);
    g.fillStyle(0x888899);
    g.fillRect(0, 2, 4, 5);
    g.fillStyle(0x333344);
    g.fillRect(14, 3, 4, 3);
    g.generateTexture('player_gun', 20, 9);
    g.destroy();
  }

  _makeBullet() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffee00);
    g.fillCircle(4, 4, 4);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(3, 3, 2);
    g.generateTexture('bullet', 8, 8);
    g.destroy();
  }

  _makeEnemyBasic() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Shadow
    g.fillStyle(0x000000, 0.35);
    g.fillCircle(15, 17, 12);
    // Body — angular hex shape
    g.fillStyle(0xe84040);
    g.fillPoints(
      [
        { x: 14, y: 2 },
        { x: 24, y: 7 },
        { x: 26, y: 18 },
        { x: 18, y: 26 },
        { x: 6, y: 26 },
        { x: 2, y: 18 },
        { x: 2, y: 7 },
      ],
      true,
    );
    // Core
    g.fillStyle(0xff6666);
    g.fillCircle(14, 14, 6);
    // Eye
    g.fillStyle(0xffff00);
    g.fillCircle(14, 14, 3);
    g.fillStyle(0x000000);
    g.fillCircle(14, 14, 1);
    g.generateTexture('enemy_basic', 28, 28);
    g.destroy();
  }

  _makeEnemyFast() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Shadow
    g.fillStyle(0x000000, 0.3);
    g.fillCircle(12, 13, 10);
    // Triangle body
    g.fillStyle(0xff8c00);
    g.fillTriangle(11, 1, 22, 21, 0, 21);
    // Inner triangle
    g.fillStyle(0xffaa44);
    g.fillTriangle(11, 6, 18, 18, 4, 18);
    // Eye
    g.fillStyle(0xff0000);
    g.fillCircle(11, 13, 3);
    g.fillStyle(0x000000);
    g.fillCircle(11, 13, 1);
    g.generateTexture('enemy_fast', 22, 22);
    g.destroy();
  }

  _makeEnemyTank() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Shadow
    g.fillStyle(0x000000, 0.4);
    g.fillCircle(21, 22, 18);
    // Heavy square body
    g.fillStyle(0x7733bb);
    g.fillRect(2, 2, 36, 36);
    // Armor plates
    g.fillStyle(0x9955dd);
    g.fillRect(4, 4, 14, 14);
    g.fillRect(22, 4, 14, 14);
    g.fillRect(4, 22, 14, 14);
    g.fillRect(22, 22, 14, 14);
    // Eyes
    g.fillStyle(0xff4444);
    g.fillCircle(13, 16, 4);
    g.fillCircle(27, 16, 4);
    g.fillStyle(0x000000);
    g.fillCircle(13, 16, 2);
    g.fillCircle(27, 16, 2);
    g.generateTexture('enemy_tank', 40, 40);
    g.destroy();
  }

  _makeEnemyBoss() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Shadow
    g.fillStyle(0x000000, 0.5);
    g.fillCircle(30, 32, 26);
    // Main body
    g.fillStyle(0xaa1111);
    g.fillCircle(28, 28, 24);
    // Outer ring
    g.lineStyle(4, 0xff3333);
    g.strokeCircle(28, 28, 24);
    // Inner pulse
    g.fillStyle(0xdd3333);
    g.fillCircle(28, 28, 16);
    // Spikes
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ix = 28 + Math.cos(a) * 20;
      const iy = 28 + Math.sin(a) * 20;
      const ox = 28 + Math.cos(a) * 30;
      const oy = 28 + Math.sin(a) * 30;
      g.fillStyle(0xff2222);
      g.fillTriangle(ix, iy, ox - 3, oy, ox + 3, oy);
    }
    // Big eye
    g.fillStyle(0xffff00);
    g.fillCircle(28, 26, 10);
    g.fillStyle(0x880000);
    g.fillCircle(28, 26, 6);
    g.fillStyle(0x000000);
    g.fillCircle(28, 26, 3);
    g.generateTexture('enemy_boss', 56, 56);
    g.destroy();
  }

  _makeEnemyBullet() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xff2266);
    g.fillCircle(6, 6, 6);
    g.fillStyle(0xffccdd);
    g.fillCircle(6, 6, 2);
    g.generateTexture('enemy_bullet', 12, 12);
    g.destroy();
  }

  _makeParticle() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('particle', 4, 4);
    g.destroy();
  }

  _makeMuzzleFlash() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffff00, 0.9);
    g.fillCircle(8, 8, 8);
    g.fillStyle(0xffffff);
    g.fillCircle(8, 8, 4);
    g.generateTexture('muzzle_flash', 16, 16);
    g.destroy();
  }

  _makeHealthPack() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x00cc44);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x00ff66);
    g.fillRect(6, 2, 4, 12);
    g.fillRect(2, 6, 12, 4);
    g.generateTexture('health_pack', 16, 16);
    g.destroy();
  }

  _makeGrid() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.lineStyle(1, 0x1a1a2e, 1);
    const step = 40;
    for (let x = 0; x <= GAME_WIDTH; x += step) g.lineBetween(x, 0, x, GAME_HEIGHT);
    for (let y = 0; y <= GAME_HEIGHT; y += step) g.lineBetween(0, y, GAME_WIDTH, y);
    g.generateTexture('grid', GAME_WIDTH, GAME_HEIGHT);
    g.destroy();
  }
}
