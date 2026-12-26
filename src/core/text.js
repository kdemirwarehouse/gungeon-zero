import { FONT } from './config.js';

/** Centered pixel-font text, the style every screen uses. */
export function addText(scene, x, y, content, size, color = '#ffffff', extra = {}) {
  return scene.add
    .text(x, y, content, { fontFamily: FONT, fontSize: `${size}px`, color, ...extra })
    .setOrigin(0.5);
}
