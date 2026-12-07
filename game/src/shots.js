// shots.js — deterministic entry points: ?seed= picks the painted variation,
// ?shot= jumps straight to a state for screenshots, ?selftest=1 runs the
// automated playthrough. All three read only the page URL, never the network.

import { LINES } from './world.js';

export function parseParams(search) {
  const params = new URLSearchParams(search || '');
  const seedRaw = Number(params.get('seed'));
  const seed = Number.isFinite(seedRaw) && seedRaw !== 0 ? Math.floor(Math.abs(seedRaw)) : 1;
  return {
    seed,
    shot: params.get('shot') || 'start',
    selftest: params.get('selftest') === '1',
  };
}

// Jump the world to a named screenshot state. Every shot keeps the full scene
// on screen: painted room, Nira, the three hotspots, a dialogue line and the
// inventory strip with both objects.
export function applyShot(world, shot) {
  if (shot === 'organ') {
    world.selected = 'fork';
    world.organ.active = true;
    world.organ.next = 0;
    world.dialogue = LINES.organReady;
    return 'organ';
  }
  if (shot === 'scale') {
    world.stage = 1;
    world.selected = 'envelope';
    world.scale.active = true;
    world.scale.holding = true;
    world.scale.needle = 0.5;
    world.dialogue = LINES.scaleReady;
    return 'scale';
  }
  if (shot === 'win') {
    world.stage = 3;
    world.envelopeRain = true;
    world.funnel.ready = true;
    world.won = true;
    world.winTime = 1;
    world.dialogue = LINES.win;
    for (let i = 0; i < 120; i++) {
      world.rain.push({
        x: 380 + ((i * 47) % 520),
        y: 60 + ((i * 29) % 340),
        len: 16,
        speed: 500,
      });
    }
    return 'win';
  }
  return 'start';
}
