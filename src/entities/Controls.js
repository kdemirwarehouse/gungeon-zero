import Phaser from 'phaser';
import { GAME_WIDTH } from '../core/config.js';

const STICK_RADIUS = 50;

/**
 * Turns keyboard, mouse and touch into one "intent" object for the player.
 * Touch: drag on the left half to move; holding the right half aims at the
 * nearest enemy and fires; a second tap on the right half dashes.
 */
export class Controls {
  constructor(scene) {
    this.scene = scene;
    scene.input.addPointer(2);
  }

  read(player, enemies) {
    const { keys } = player;
    const pointers = this.scene.input.manager.pointers.filter((p) => p.isDown);
    const stick = pointers.find((p) => p.wasTouch && p.downX < GAME_WIDTH / 2);
    const trigger = pointers.find((p) => p !== stick);
    const mouse = this.scene.input.activePointer;

    const move = {
      x: Number(keys.right.isDown || keys.d.isDown) - Number(keys.left.isDown || keys.a.isDown),
      y: Number(keys.down.isDown || keys.s.isDown) - Number(keys.up.isDown || keys.w.isDown),
    };
    if (stick) {
      move.x = Phaser.Math.Clamp((stick.x - stick.downX) / STICK_RADIUS, -1, 1);
      move.y = Phaser.Math.Clamp((stick.y - stick.downY) / STICK_RADIUS, -1, 1);
    }

    let target = mouse;
    if (trigger?.wasTouch || stick) target = enemies.nearest(player.x, player.y) ?? mouse;

    const secondTap = pointers.filter((p) => p.wasTouch && p !== stick).length > 1;

    return {
      move,
      aim: Phaser.Math.Angle.Between(player.x, player.y, target.x, target.y),
      fire: Boolean(trigger),
      dash: keys.shift.isDown || keys.space.isDown || secondTap,
    };
  }
}
