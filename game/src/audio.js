// Generated WebAudio sounds: no files, no network.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, freq, gain = 0.1, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  cast() { noise(0.35, 1400, 0.07); tone(320, 0.3, 'sine', 0.03, 720); },
  splash() { noise(0.28, 700, 0.14); tone(210, 0.18, 'sine', 0.05, 90); },
  plip() { tone(880, 0.09, 'sine', 0.1, 520); },
  bite() { tone(1180, 0.1, 'square', 0.05); tone(1180, 0.12, 'square', 0.05, null, 0.13); },
  reel() { noise(0.05, 2600, 0.035); },
  snap() { noise(0.12, 3200, 0.16); tone(1400, 0.2, 'sawtooth', 0.04, 200); },
  escape() { tone(520, 0.35, 'sine', 0.07, 240); },
  catchJingle(rarity = 0) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.09));
    if (rarity >= 2) [1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, null, 0.38 + i * 0.11));
  },
  coin() { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.16, 'square', 0.04, null, 0.07); },
  buy() { tone(784, 0.1, 'triangle', 0.09); tone(1175, 0.18, 'triangle', 0.09, null, 0.09); },
  denied() { tone(196, 0.18, 'square', 0.05); },
  dawn() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, null, i * 0.16)); },
};
