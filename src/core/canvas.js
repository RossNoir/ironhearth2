// Project Ironhearth · core/canvas.js: The game canvas, the minimap canvas, TILE and resizing.
/* ============================================================================
   PROJECT IRONHEARTH — v0.4 KALDERA CANON & FULL WHISPERING WOODS
   3 Maps: Ironhearth Hub (48x36), Whispering Woods (120x90), Slagborn Hollow (44x36)
   ============================================================================ */

export const TILE = 32;
export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');
export const miniCanvas = document.getElementById('minimapCanvas');
export const miniCtx = miniCanvas.getContext('2d');

export function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
