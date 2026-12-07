// world.js — state, puzzle rules and dialogue for "Loket untuk Hujan Terakhir".
// A floating post office that mails rain to dry cities. Nira, the clerk in the
// yellow coat, must send one last rain before the office sinks into the fog.

export const PALETTE = {
  night: '#243746',
  nightDeep: '#1a2a38',
  fog: '#E9DFC7',
  fogDim: '#cfc3a5',
  coat: '#DFAE45',
  coatDeep: '#b8892f',
  stamp: '#B65345',
  brass: '#c9a227',
  wood: '#6b4a2f',
  woodDeep: '#4e3421',
  sky: '#7fa3b8',
  cloud: '#e8e2d2',
  rain: '#8fb8d8',
  ink: '#22303c',
};

export const ORGAN_SEQUENCE = ['D', 'A', 'S'];
export const SCALE_SWEET_MIN = 0.42;
export const SCALE_SWEET_MAX = 0.58;

export const LINES = {
  intro: 'Alamatnya jelas. Kenapa hujannya masih tersesat?',
  organNeedFork:
    'Organ Angin diam saja. Ambil Garpu Nada dulu, baru tutsnya mau menyala.',
  organReady: 'Tuts menyala: D — A — S. Tekan tutsnya sesuai urutan.',
  organWrong: 'Nada salah — urutannya mulai lagi dari D.',
  organDone: 'Anginnya nurut sekarang. Tinggal memadatkan kabut jadi hujan.',
  organAlready: 'Angin sudah disetel. Arahnya tidak akan berubah lagi.',
  scaleNeedEnvelope:
    'Timbangan Embun butuh wadah. Ambil Amplop Kain dulu, baru kabut bisa dipadatkan.',
  scaleReady: 'Tahan Spasi. Lepas saat jarum tepat di tengah.',
  scaleMiss: 'Jarum meleset — kabutnya buyar lagi. Tahan, lalu lepas di tengah.',
  scaleDone: 'Amplopnya berat — hujan sudah di dalam. Kirim lewat corong.',
  scaleAlready: 'Hujannya sudah terpadat rapi di dalam amplop.',
  funnelNeedRain:
    'Corong ini hanya mau Amplop Hujan. Padatkan kabut di timbangan dulu.',
  funnelReady: 'Corong terbuka, alamat terkunci. Tekan Enter untuk mengirim hujan.',
  win: 'Hujan turun di Kota Kering. Loket ini selamat — untuk malam ini.',
  niraHint0: 'Nira: "Tiga alat, tiga langkah. Mulai dari Organ Angin di kiri."',
  niraHint1: 'Nira: "Kabut di timbangan itu beratnya pas kalau jarum di tengah."',
  niraHint2: 'Nira: "Corong di kanan. Amplop Hujan, lalu Enter. Jangan ragu."',
  niraWin: 'Nira: "Dengar itu? Kota Kering sedang basah kuyup."',
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const world = {
    seed,
    stage: 0, // 0 = tune the wind, 1 = pack the dew, 2 = send it, 3 = won
    selected: null, // 'fork' | 'envelope' | null
    envelopeRain: false,
    organ: { active: false, next: 0 },
    scale: { active: false, holding: false, needle: 0.2, dir: 1 },
    funnel: { ready: false },
    won: false,
    winTime: 0,
    time: 0,
    dialogue: LINES.intro,
    rain: [],
    clouds: [],
    dabs: [],
  };
  for (let i = 0; i < 5; i++) {
    world.clouds.push({
      x: rng() * 520,
      y: 90 + rng() * 240,
      s: 0.6 + rng() * 0.9,
      speed: 6 + rng() * 10,
    });
  }
  const dabColors = ['#2e4a5e', '#3a5a70', '#1f3242', '#d8cfae', '#b3a37e'];
  for (let i = 0; i < 260; i++) {
    world.dabs.push({
      x: rng() * 1280,
      y: rng() * 700,
      r: 6 + rng() * 26,
      color: dabColors[Math.floor(rng() * dabColors.length)],
      alpha: 0.05 + rng() * 0.09,
    });
  }
  return world;
}

export function selectItem(world, id) {
  if (id !== 'fork' && id !== 'envelope') return false;
  world.selected = world.selected === id ? null : id;
  return true;
}

export function itemLabel(world, id) {
  if (id === 'fork') return 'Garpu Nada';
  return world.envelopeRain ? 'Amplop Hujan' : 'Amplop Kain';
}

export function clickHotspot(world, id) {
  if (id === 'organ') {
    if (world.stage !== 0) {
      world.dialogue = LINES.organAlready;
      return 'done';
    }
    if (world.selected !== 'fork') {
      world.dialogue = LINES.organNeedFork;
      return 'need-fork';
    }
    world.organ.active = true;
    world.organ.next = 0;
    world.dialogue = LINES.organReady;
    return 'ready';
  }
  if (id === 'scale') {
    if (world.stage !== 1) {
      world.dialogue = world.stage === 0 ? LINES.organNeedFork : LINES.scaleAlready;
      return world.stage === 0 ? 'too-early' : 'done';
    }
    if (world.selected !== 'envelope') {
      world.dialogue = LINES.scaleNeedEnvelope;
      return 'need-envelope';
    }
    world.scale.active = true;
    world.scale.needle = 0.2;
    world.scale.dir = 1;
    world.dialogue = LINES.scaleReady;
    return 'ready';
  }
  if (id === 'funnel') {
    if (world.stage !== 2) {
      world.dialogue = LINES.funnelNeedRain;
      return 'too-early';
    }
    if (world.selected !== 'envelope' || !world.envelopeRain) {
      world.dialogue = LINES.funnelNeedRain;
      return 'need-rain';
    }
    world.funnel.ready = true;
    world.dialogue = LINES.funnelReady;
    return 'ready';
  }
  return 'unknown';
}

export function pressOrganKey(world, key) {
  if (!world.organ.active || world.stage !== 0) return 'idle';
  const expected = ORGAN_SEQUENCE[world.organ.next];
  if (key !== expected) {
    world.organ.next = 0;
    world.dialogue = LINES.organWrong;
    return 'wrong';
  }
  world.organ.next += 1;
  if (world.organ.next >= ORGAN_SEQUENCE.length) {
    world.organ.active = false;
    world.stage = 1;
    world.selected = null;
    world.dialogue = LINES.organDone;
    return 'done';
  }
  return 'ok';
}

export function scaleHoldStart(world) {
  if (!world.scale.active || world.stage !== 1) return false;
  world.scale.holding = true;
  return true;
}

export function scaleHoldEnd(world) {
  if (!world.scale.holding) return 'idle';
  world.scale.holding = false;
  const n = world.scale.needle;
  if (n >= SCALE_SWEET_MIN && n <= SCALE_SWEET_MAX) {
    world.scale.active = false;
    world.stage = 2;
    world.envelopeRain = true;
    world.selected = null;
    world.dialogue = LINES.scaleDone;
    return 'done';
  }
  world.dialogue = LINES.scaleMiss;
  return 'miss';
}

export function pressEnterKey(world) {
  if (world.stage !== 2 || !world.funnel.ready) return 'idle';
  world.won = true;
  world.stage = 3;
  world.winTime = 0;
  world.dialogue = LINES.win;
  return 'won';
}

export function clickNira(world) {
  if (world.won) world.dialogue = LINES.niraWin;
  else if (world.stage === 0) world.dialogue = LINES.niraHint0;
  else if (world.stage === 1) world.dialogue = LINES.niraHint1;
  else world.dialogue = LINES.niraHint2;
  return world.dialogue;
}

export function objectiveText(world) {
  if (world.won) return 'Hujan terkirim — Kota Kering basah lagi.';
  if (world.stage === 0) return 'Langkah 1 dari 3: setel arah angin di Organ Angin.';
  if (world.stage === 1) return 'Langkah 2 dari 3: padatkan kabut di Timbangan Embun.';
  return 'Langkah 3 dari 3: kirim Amplop Hujan lewat Corong Pengiriman.';
}

export function updateWorld(world, dt) {
  world.time += dt;
  if (world.scale.holding && world.scale.active) {
    world.scale.needle += world.scale.dir * dt * 0.85;
    if (world.scale.needle >= 1) {
      world.scale.needle = 1;
      world.scale.dir = -1;
    } else if (world.scale.needle <= 0) {
      world.scale.needle = 0;
      world.scale.dir = 1;
    }
  }
  for (const cloud of world.clouds) {
    cloud.x += cloud.speed * dt;
    if (cloud.x > 560) cloud.x = -160;
  }
  if (world.won) {
    world.winTime += dt;
    if (world.rain.length < 220 && Math.random() < 0.9) {
      world.rain.push({
        x: 380 + Math.random() * 520,
        y: 60 + Math.random() * 40,
        len: 14 + Math.random() * 18,
        speed: 420 + Math.random() * 260,
      });
    }
  }
  for (let i = world.rain.length - 1; i >= 0; i--) {
    const drop = world.rain[i];
    drop.y += drop.speed * dt;
    drop.x -= drop.speed * dt * 0.12;
    if (drop.y > 430) world.rain.splice(i, 1);
  }
}
