// input.js — mouse and keyboard for the game: hover labels, hotspot clicks,
// inventory selection, organ keys (A/S/D), dew scale (hold Space) and send (Enter).

import { HOTSPOTS, NIRA_RECT, INVENTORY } from './render.js';
import {
  selectItem,
  clickHotspot,
  pressOrganKey,
  scaleHoldStart,
  scaleHoldEnd,
  pressEnterKey,
  clickNira,
} from './world.js';

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    if (pointIn(HOTSPOTS[id], x, y)) return id;
  }
  return null;
}

export function inventoryAt(x, y) {
  if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.h) return null;
  for (const slot of INVENTORY.slots) {
    if (x >= slot.x && x <= slot.x + slot.w) return slot.id;
  }
  return null;
}

export function hoverAt(world, x, y) {
  const hot = hotspotAt(x, y);
  if (hot) return hot;
  if (pointIn(NIRA_RECT, x, y)) return 'nira';
  const inv = inventoryAt(x, y);
  if (inv) return 'inv-' + inv;
  return null;
}

export function attachInput(canvas, world, ui, sound) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  function refreshCursor() {
    canvas.style.cursor = ui.hover ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    ui.mouse = p;
    ui.hover = hoverAt(world, p.x, p.y);
    refreshCursor();
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hover = null;
    refreshCursor();
  });

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    const inv = inventoryAt(p.x, p.y);
    if (inv) {
      selectItem(world, inv);
      sound.click();
      return;
    }
    const hot = hotspotAt(p.x, p.y);
    if (hot) {
      const result = clickHotspot(world, hot);
      if (result === 'ready') sound.chime();
      else if (result === 'done' || result === 'too-early') sound.error();
      else sound.click();
      return;
    }
    if (pointIn(NIRA_RECT, p.x, p.y)) {
      clickNira(world);
      sound.click();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.code === 'Space') event.preventDefault();
      return;
    }
    const key = event.key.toUpperCase();
    if (key === 'A' || key === 'S' || key === 'D') {
      const result = pressOrganKey(world, key);
      if (result === 'done') sound.chime();
      else if (result === 'wrong') sound.error();
      else if (result === 'ok') sound.note(key);
    } else if (event.code === 'Space') {
      event.preventDefault();
      if (scaleHoldStart(world)) sound.note('S');
    } else if (event.key === 'Enter') {
      const result = pressEnterKey(world);
      if (result === 'won') sound.rain();
      else sound.error();
    } else if (key === '1') {
      selectItem(world, 'fork');
      sound.click();
    } else if (key === '2') {
      selectItem(world, 'envelope');
      sound.click();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') {
      const result = scaleHoldEnd(world);
      if (result === 'done') sound.chime();
      else if (result === 'miss') sound.error();
    }
  });
}
