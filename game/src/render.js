// render.js — every picture in the game is drawn here in code: the floating
// post office, the cloud sea, Nira, the three hotspots and the inventory strip.
// No image file is loaded; the painted look comes from layered organic shapes
// and deterministic gouache dabs stored on the world.

import { PALETTE, ORGAN_SEQUENCE, itemLabel, objectiveText } from './world.js';

export const HOTSPOTS = {
  organ: { x: 64, y: 178, w: 232, h: 330, label: 'Organ Angin', keys: 'tuts A · S · D' },
  scale: { x: 462, y: 428, w: 372, h: 192, label: 'Timbangan Embun', keys: 'tahan Spasi' },
  funnel: { x: 986, y: 196, w: 212, h: 306, label: 'Corong Pengiriman', keys: 'tekan Enter' },
};

export const NIRA_RECT = { x: 852, y: 356, w: 128, h: 296 };
export const INVENTORY = {
  y: 706,
  h: 86,
  slots: [
    { id: 'fork', x: 470, w: 150 },
    { id: 'envelope', x: 640, w: 150 },
  ],
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function brushStroke(ctx, x, y, len, angle, color, width, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 70 * s, 26 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 42 * s, y + 8 * s, 44 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 44 * s, y + 8 * s, 48 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6 * s, y - 18 * s, 40 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, world) {
  // Arched window onto the sea of clouds.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(380, 420);
  ctx.lineTo(380, 170);
  ctx.quadraticCurveTo(380, 66, 490, 60);
  ctx.lineTo(790, 60);
  ctx.quadraticCurveTo(900, 66, 900, 170);
  ctx.lineTo(900, 420);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 60, 0, 420);
  sky.addColorStop(0, '#9db9c9');
  sky.addColorStop(0.55, PALETTE.sky);
  sky.addColorStop(1, '#e6dcc0');
  ctx.fillStyle = sky;
  ctx.fillRect(380, 60, 520, 360);
  // Distant dry city below the clouds.
  ctx.fillStyle = '#8a7a5c';
  const roofs = [410, 470, 540, 610, 690, 760, 830];
  roofs.forEach((rx, i) => {
    const h = 34 + ((i * 37) % 42);
    ctx.fillRect(rx, 400 - h, 52, h);
    ctx.beginPath();
    ctx.moveTo(rx - 4, 400 - h);
    ctx.lineTo(rx + 26, 400 - h - 16);
    ctx.lineTo(rx + 56, 400 - h);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = '#a08a68';
  ctx.fillRect(380, 398, 520, 22);
  for (const cloud of world.clouds) {
    drawCloud(ctx, 380 + cloud.x, cloud.y, cloud.s, PALETTE.cloud);
    drawCloud(ctx, 380 + cloud.x + 30, cloud.y + 26, cloud.s * 0.7, '#d9d2bd');
  }
  // Rain over the city once the rain is sent.
  if (world.won) {
    ctx.strokeStyle = 'rgba(143,184,216,0.85)';
    ctx.lineWidth = 2;
    for (const drop of world.rain) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + drop.len);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(127,163,184,0.25)';
    ctx.fillRect(380, 60, 520, 360);
  }
  ctx.restore();
  // Window frame.
  ctx.save();
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(380, 420);
  ctx.lineTo(380, 170);
  ctx.quadraticCurveTo(380, 66, 490, 60);
  ctx.lineTo(790, 60);
  ctx.quadraticCurveTo(900, 66, 900, 170);
  ctx.lineTo(900, 420);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 60);
  ctx.lineTo(640, 420);
  ctx.moveTo(380, 240);
  ctx.lineTo(900, 240);
  ctx.stroke();
  ctx.restore();
}

function drawOrgan(ctx, world, ui) {
  const h = HOTSPOTS.organ;
  const glow = world.organ.active || ui.hover === 'organ';
  ctx.save();
  if (glow) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(world.time * 3);
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 6;
    roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 18);
    ctx.stroke();
    ctx.restore();
  }
  // Wooden organ case.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, h.x, h.y, h.w, h.h, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDeep;
  roundRect(ctx, h.x + 10, h.y + 10, h.w - 20, h.h - 20, 8);
  ctx.fill();
  // Pipes, tallest in the middle.
  const pipeHeights = [150, 190, 230, 260, 230, 190, 150];
  pipeHeights.forEach((ph, i) => {
    const px = h.x + 22 + i * 28;
    const py = h.y + 250 - ph;
    ctx.fillStyle = i % 2 === 0 ? '#d9c98f' : '#b8a05e';
    roundRect(ctx, px, py, 20, ph, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(36,55,70,0.55)';
    ctx.beginPath();
    ctx.ellipse(px + 10, py + 4, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Three keys, lighting up in the order D — A — S.
  const keys = ['A', 'S', 'D'];
  keys.forEach((key, i) => {
    const kx = h.x + 28 + i * 62;
    const ky = h.y + 268;
    const litIndex = ORGAN_SEQUENCE.indexOf(key);
    const isNext = world.organ.active && world.organ.next === litIndex;
    const isDone = world.organ.active && world.organ.next > litIndex;
    ctx.fillStyle = isNext ? PALETTE.coat : isDone ? '#7fae7a' : PALETTE.fog;
    roundRect(ctx, kx, ky, 52, 44, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(key, kx + 26, ky + 24);
  });
  ctx.restore();
  drawHotspotLabel(ctx, h, world.organ.active ? 'Organ Angin — menyala!' : 'Organ Angin');
}

function drawScale(ctx, world, ui) {
  const h = HOTSPOTS.scale;
  const glow = world.scale.active || ui.hover === 'scale';
  ctx.save();
  if (glow) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(world.time * 3);
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 6;
    roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 18);
    ctx.stroke();
    ctx.restore();
  }
  // Table.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, h.x - 6, h.y + 118, h.w + 12, 26, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(h.x + 30, h.y + 144, 18, 48);
  ctx.fillRect(h.x + h.w - 48, h.y + 144, 18, 48);
  // Brass balance: post, beam, two pans.
  const cx = h.x + h.w / 2;
  const topY = h.y + 18;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, topY + 96);
  ctx.lineTo(cx, topY);
  ctx.stroke();
  const tilt = (world.scale.needle - 0.5) * 0.35;
  ctx.save();
  ctx.translate(cx, topY + 6);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.lineTo(110, 0);
  ctx.stroke();
  ctx.restore();
  const panY = topY + 52;
  [-110, 110].forEach((dx) => {
    const px = cx + dx * Math.cos(tilt);
    const py = topY + 6 + dx * Math.sin(tilt) + 46;
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + dx * Math.cos(tilt), topY + 6 + dx * Math.sin(tilt));
    ctx.lineTo(px - 26, py);
    ctx.moveTo(cx + dx * Math.cos(tilt), topY + 6 + dx * Math.sin(tilt));
    ctx.lineTo(px + 26, py);
    ctx.stroke();
    ctx.fillStyle = '#d9c98f';
    ctx.beginPath();
    ctx.ellipse(px, py + 4, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Fog parcel on the left pan, growing as the needle is held.
  ctx.fillStyle = 'rgba(233,223,199,0.95)';
  ctx.beginPath();
  ctx.ellipse(cx - 110, panY - 8, 18 + world.scale.needle * 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dial with the green sweet zone.
  const dx0 = h.x + 24;
  const dy = h.y + 96;
  ctx.fillStyle = PALETTE.fog;
  roundRect(ctx, dx0, dy - 12, 130, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#7fae7a';
  ctx.fillRect(dx0 + 130 * 0.42, dy - 12, 130 * 0.16, 24);
  ctx.fillStyle = PALETTE.stamp;
  const nx = dx0 + 130 * world.scale.needle;
  ctx.beginPath();
  ctx.moveTo(nx, dy - 16);
  ctx.lineTo(nx - 6, dy - 30);
  ctx.lineTo(nx + 6, dy - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.restore();
  drawHotspotLabel(ctx, { x: h.x, y: h.y - 4, w: h.w, h: 20 }, world.scale.active ? 'Timbangan Embun — tahan Spasi!' : 'Timbangan Embun');
}

function drawFunnel(ctx, world, ui) {
  const h = HOTSPOTS.funnel;
  const glow = world.funnel.ready || ui.hover === 'funnel';
  ctx.save();
  if (glow) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(world.time * 3);
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 6;
    roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 18);
    ctx.stroke();
    ctx.restore();
  }
  // Brass delivery funnel with a pipe up to the window.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(h.x + 16, h.y + 40);
  ctx.lineTo(h.x + h.w - 16, h.y + 40);
  ctx.lineTo(h.x + h.w / 2 + 22, h.y + 150);
  ctx.lineTo(h.x + h.w / 2 - 22, h.y + 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8842a';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + 40, (h.w - 32) / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + 40, (h.w - 52) / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // A rain envelope waiting inside when the funnel is ready.
  if (world.funnel.ready) {
    ctx.fillStyle = PALETTE.fog;
    roundRect(ctx, h.x + 62, h.y + 66, 88, 56, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.stamp;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.stamp;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HUJAN', h.x + h.w / 2, h.y + 98);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(h.x + h.w / 2 - 14, h.y + 150, 28, 120);
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(h.x + h.w / 2 - 34, h.y + 268, 68, 16);
  // Red stamp seal.
  ctx.fillStyle = PALETTE.stamp;
  ctx.beginPath();
  ctx.arc(h.x + h.w - 34, h.y + 190, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fog;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('POS', h.x + h.w - 34, h.y + 195);
  ctx.restore();
  drawHotspotLabel(ctx, h, world.funnel.ready ? 'Corong Pengiriman — tekan Enter!' : 'Corong Pengiriman');
}

function drawHotspotLabel(ctx, rect, text) {
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  const x = Math.max(8, Math.min(1280 - w - 8, rect.x + rect.w / 2 - w / 2));
  const y = rect.y - 34;
  ctx.fillStyle = 'rgba(26,42,56,0.92)';
  roundRect(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = PALETTE.fog;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
  ctx.restore();
}

function drawNira(ctx, world, ui) {
  const r = NIRA_RECT;
  const hover = ui.hover === 'nira';
  ctx.save();
  if (hover) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 5;
    roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 18);
    ctx.stroke();
    ctx.restore();
  }
  const cx = r.x + r.w / 2;
  const bob = Math.sin(world.time * 1.4) * 2;
  // Legs and boots.
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(cx - 26, r.y + 218, 20, 62);
  ctx.fillRect(cx + 6, r.y + 218, 20, 62);
  ctx.fillStyle = '#1a2a38';
  ctx.fillRect(cx - 30, r.y + 272, 28, 14);
  ctx.fillRect(cx + 4, r.y + 272, 28, 14);
  // Yellow coat, the silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(cx - 44, r.y + 226);
  ctx.lineTo(cx - 34, r.y + 96);
  ctx.quadraticCurveTo(cx, r.y + 78, cx + 34, r.y + 96);
  ctx.lineTo(cx + 44, r.y + 226);
  ctx.quadraticCurveTo(cx, r.y + 238, cx - 44, r.y + 226);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coatDeep;
  ctx.fillRect(cx - 4, r.y + 96, 8, 128);
  // Collar and buttons.
  ctx.fillStyle = PALETTE.fog;
  ctx.beginPath();
  ctx.moveTo(cx - 16, r.y + 92);
  ctx.lineTo(cx, r.y + 112);
  ctx.lineTo(cx + 16, r.y + 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  [130, 158, 186].forEach((by) => {
    ctx.beginPath();
    ctx.arc(cx, r.y + by, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  // Arms: one resting, one holding a letter.
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 32, r.y + 116);
  ctx.lineTo(cx - 52, r.y + 178);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 32, r.y + 116);
  ctx.lineTo(cx + 54, r.y + 168);
  ctx.stroke();
  // Letter in hand.
  ctx.save();
  ctx.translate(cx + 58, r.y + 178);
  ctx.rotate(0.35);
  ctx.fillStyle = PALETTE.fog;
  ctx.fillRect(-16, -22, 32, 44);
  ctx.strokeStyle = PALETTE.stamp;
  ctx.lineWidth = 2;
  ctx.strokeRect(-16, -22, 32, 44);
  ctx.restore();
  // Head, hair bun, postal cap.
  const hy = r.y + 52 + bob;
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(cx, hy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(cx, hy - 8, 26, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, hy - 30, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.stamp;
  ctx.beginPath();
  ctx.moveTo(cx - 27, hy - 16);
  ctx.quadraticCurveTo(cx, hy - 44, cx + 27, hy - 16);
  ctx.lineTo(cx + 27, hy - 24);
  ctx.quadraticCurveTo(cx, hy - 50, cx - 27, hy - 24);
  ctx.closePath();
  ctx.fill();
  // Face.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx - 9, hy + 2, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 9, hy + 2, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, hy + 8, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Satchel strap.
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 34, r.y + 100);
  ctx.lineTo(cx + 30, r.y + 200);
  ctx.stroke();
  ctx.restore();
  // Name tag.
  ctx.save();
  ctx.fillStyle = 'rgba(26,42,56,0.92)';
  roundRect(ctx, cx - 34, r.y + 292, 68, 22, 11);
  ctx.fill();
  ctx.fillStyle = PALETTE.fog;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NIRA', cx, r.y + 304);
  ctx.restore();
}

function drawForkIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8a7a3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-14, 2);
  ctx.quadraticCurveTo(-14, 12, 0, 12);
  ctx.quadraticCurveTo(14, 12, 14, 2);
  ctx.lineTo(14, -22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 34, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnvelopeIcon(ctx, x, y, rain) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = rain ? '#cfe3ef' : PALETTE.fog;
  ctx.fillRect(-26, -18, 52, 36);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -18, 52, 36);
  ctx.beginPath();
  ctx.moveTo(-26, -18);
  ctx.lineTo(0, 4);
  ctx.lineTo(26, -18);
  ctx.stroke();
  if (rain) {
    ctx.fillStyle = '#4a7ba6';
    [-14, 0, 14].forEach((dx) => {
      ctx.beginPath();
      ctx.ellipse(dx, 12, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = PALETTE.stamp;
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HUJAN', 0, -22);
  }
  ctx.restore();
}

function drawInventory(ctx, world, ui) {
  const inv = INVENTORY;
  ctx.save();
  ctx.fillStyle = 'rgba(26,42,56,0.96)';
  ctx.fillRect(0, inv.y, 1280, inv.h);
  ctx.fillStyle = PALETTE.coat;
  ctx.fillRect(0, inv.y, 1280, 4);
  ctx.fillStyle = PALETTE.fog;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAS POS', 24, inv.y + 24);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = PALETTE.fogDim;
  ctx.fillText('klik barang, lalu klik alatnya', 24, inv.y + 52);
  INVENTORY.slots.forEach((slot) => {
    const selected = world.selected === slot.id;
    const hover = ui.hover === 'inv-' + slot.id;
    const sy = inv.y + 8 + (selected ? -4 : 0);
    ctx.fillStyle = selected ? '#3d5a74' : '#2e4a5e';
    roundRect(ctx, slot.x, sy, slot.w, 70, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.coat : hover ? PALETTE.fog : '#55708a';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (slot.id === 'fork') drawForkIcon(ctx, slot.x + 34, sy + 36, 1);
    else drawEnvelopeIcon(ctx, slot.x + 34, sy + 36, world.envelopeRain);
    ctx.fillStyle = PALETTE.fog;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(itemLabel(world, slot.id), slot.x + 66, sy + 30);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = PALETTE.fogDim;
    ctx.fillText(slot.id === 'fork' ? 'untuk Organ Angin' : 'untuk Timbangan', slot.x + 66, sy + 50);
  });
  // Progress pips.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.fog;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(world.won ? 'Terkirim ✓' : `Langkah ${Math.min(world.stage + 1, 3)} / 3`, 1256, inv.y + 24);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = PALETTE.fogDim;
  ctx.fillText(world.won ? 'Kota Kering basah lagi' : 'sebelum kabut menelan loket', 1256, inv.y + 52);
  ctx.restore();
}

function drawDialogue(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(233,223,199,0.96)';
  roundRect(ctx, 16, 12, 1248, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.stamp;
  ctx.beginPath();
  ctx.arc(48, 40, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fog;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 48, 41);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.dialogue, 76, 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#5a6a78';
  ctx.fillText(objectiveText(world), 76, 56);
  ctx.restore();
}

function drawWinBanner(ctx, world) {
  if (!world.won) return;
  const a = Math.min(1, world.winTime * 1.2);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(26,42,56,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.fog;
  roundRect(ctx, 280, 230, 600, 190, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.stamp;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HUJAN TERKIRIM', 580, 296);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Hujan turun di Kota Kering.', 580, 342);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#5a6a78';
  ctx.fillText('Nira menutup loket — untuk malam ini, kabut kalah.', 580, 376);
  ctx.restore();
}

function drawCursorHint(ctx, ui) {
  if (!ui.hover || !ui.mouse) return;
  const names = {
    organ: 'Organ Angin — klik untuk menyetel angin',
    scale: 'Timbangan Embun — klik untuk memadatkan kabut',
    funnel: 'Corong Pengiriman — klik untuk mengirim',
    nira: 'Nira — klik untuk bertanya',
    'inv-fork': 'Garpu Nada — klik untuk memilih',
    'inv-envelope': 'Amplop — klik untuk memilih',
  };
  const text = names[ui.hover];
  if (!text) return;
  ctx.save();
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  let x = ui.mouse.x + 16;
  let y = ui.mouse.y + 18;
  if (x + w > 1272) x = ui.mouse.x - w - 8;
  if (y > 690) y = ui.mouse.y - 34;
  ctx.fillStyle = 'rgba(26,42,56,0.95)';
  roundRect(ctx, x, y, w, 26, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.fog;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10, y + 14);
  ctx.restore();
}

export function drawScene(ctx, world, ui) {
  // Wall and floor.
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.nightDeep;
  ctx.fillRect(0, 640, 1280, 66);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(0, 640, 1280, 66);
  ctx.fillStyle = '#4a3826';
  for (let x = 0; x < 1280; x += 90) ctx.fillRect(x, 640, 3, 66);
  // Gouache dabs for a painted wall.
  for (const dab of world.dabs) {
    blob(ctx, dab.x, dab.y, dab.r, dab.r * 0.7, dab.color, dab.alpha);
  }
  // Wall brush strokes near the ceiling.
  for (let i = 0; i < 40; i++) {
    const x = 20 + ((i * 173) % 1240);
    brushStroke(ctx, x, 84 + (i % 5) * 6, 60, 0.05, '#31495c', 5, 0.25);
  }
  // Title plate above the window.
  ctx.save();
  ctx.fillStyle = PALETTE.fog;
  roundRect(ctx, 470, 76, 340, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LOKET POS TERAPUNG — No. 7', 640, 94);
  ctx.restore();
  drawWindow(ctx, world);
  drawOrgan(ctx, world, ui);
  drawScale(ctx, world, ui);
  drawFunnel(ctx, world, ui);
  drawNira(ctx, world, ui);
  // Hanging stamp poster on the left wall.
  ctx.save();
  ctx.fillStyle = PALETTE.fog;
  ctx.fillRect(300, 84, 62, 78);
  ctx.strokeStyle = PALETTE.stamp;
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 84, 62, 78);
  ctx.fillStyle = PALETTE.stamp;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HUJAN', 331, 112);
  ctx.fillText('1×', 331, 134);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('TERAKHIR', 331, 150);
  ctx.restore();
  drawDialogue(ctx, world);
  drawInventory(ctx, world, ui);
  drawWinBanner(ctx, world);
  drawCursorHint(ctx, ui);
}
