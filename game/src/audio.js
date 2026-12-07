// audio.js — all sound is synthesized with WebAudio oscillators and filtered
// noise. Nothing is loaded from a file, and every call is guarded so the game
// never crashes in a headless browser without audio.

export function createAudio() {
  let ctx = null;
  let rainNodes = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gainValue, when) {
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      const t = ac.currentTime + (when || 0);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainValue || 0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch {
      // Sound is garnish; a failure must never break the game.
    }
  }

  return {
    click() {
      tone(660, 0.07, 'triangle', 0.08);
    },
    note(key) {
      const freqs = { A: 440, S: 523.25, D: 587.33 };
      tone(freqs[key] || 440, 0.25, 'sine', 0.14);
    },
    chime() {
      tone(523.25, 0.3, 'sine', 0.12);
      tone(659.25, 0.35, 'sine', 0.12, 0.09);
      tone(783.99, 0.5, 'sine', 0.12, 0.18);
    },
    error() {
      tone(196, 0.18, 'square', 0.05);
    },
    rain() {
      const ac = ensure();
      if (!ac) return;
      try {
        if (ac.state === 'suspended') void ac.resume();
        const len = ac.sampleRate * 2;
        const buffer = ac.createBuffer(1, len, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1200;
        const gain = ac.createGain();
        gain.gain.value = 0.05;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        src.start();
        rainNodes = { src, gain };
      } catch {
        // Rain sound is optional.
      }
    },
    stopRain() {
      try {
        if (rainNodes) {
          rainNodes.src.stop();
          rainNodes = null;
        }
      } catch {
        rainNodes = null;
      }
    },
  };
}
