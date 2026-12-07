// main.js — bootstrap and game loop for "Loket untuk Hujan Terakhir".
// Fixed logical stage 1280x800, scaled to fit the browser window; one
// requestAnimationFrame loop drives the world update and the painted render.

import { createWorld, updateWorld } from './world.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { parseParams, applyShot } from './shots.js';
import { runSelftest } from './selftest.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = parseParams(window.location.search);
const world = createWorld(params.seed);
const sound = createAudio();
const ui = { hover: null, mouse: null };

window.__game = { world, ui, params };
window.addEventListener('error', (event) => {
  document.title = 'GAME ERROR: ' + (event.message || 'unknown');
});

applyShot(world, params.shot);
attachInput(canvas, world, ui, sound);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(800 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateWorld(world, dt);
  drawScene(ctx, world, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (params.selftest) {
  // Let one frame paint first, then drive the whole game end to end.
  setTimeout(() => {
    try {
      const result = runSelftest(world);
      // eslint-disable-next-line no-console
      console.log('SELFTEST', result.pass ? 'PASS' : 'FAIL', JSON.stringify(result.steps));
    } catch (err) {
      document.title = 'SELFTEST FAIL: ' + err.message;
    }
  }, 300);
}
