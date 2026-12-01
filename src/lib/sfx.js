// Procedural Web Audio effects: no audio files, nothing plays until the visitor turns sound on.
let enabled = false;
let ctx = null;
let master = null;
let rumble = null;

const audio = () => {
  if (!enabled || typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

const noiseBuffer = (c, seconds) => {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
};

const burstNoise = (c, { dur, freq, q = 1, type = "bandpass", gain = 0.5, attack = 0.005 }) => {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
  src.stop(t + dur + 0.05);
};

export function setSfxEnabled(v) {
  enabled = Boolean(v);
  if (!enabled) {
    rumbleStop();
    ctx?.suspend?.().catch(() => {});
  }
}

export function spark() {
  const c = audio();
  if (!c) return;
  burstNoise(c, { dur: 0.09, freq: 5200, q: 3, type: "highpass", gain: 0.35 });
  burstNoise(c, { dur: 0.05, freq: 2600, q: 6, gain: 0.25 });
}

export function sizzle() {
  const c = audio();
  if (!c) return;
  burstNoise(c, { dur: 0.6, freq: 6500, q: 0.7, type: "highpass", gain: 0.22, attack: 0.03 });
  for (let i = 0; i < 5; i++) setTimeout(() => ctx && enabled && burstNoise(ctx, { dur: 0.03, freq: 3000 + Math.random() * 4000, q: 8, gain: 0.2 }), i * 70 + Math.random() * 60);
}

export function boom() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 1.1);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  o.connect(g).connect(master);
  o.start(t);
  o.onended = () => { o.disconnect(); g.disconnect(); };
  o.stop(t + 1.5);
  burstNoise(c, { dur: 1.6, freq: 700, q: 0.5, type: "lowpass", gain: 0.8, attack: 0.01 });
  burstNoise(c, { dur: 0.35, freq: 4000, q: 1, type: "highpass", gain: 0.4 });
}

export function rumbleStart() {
  const c = audio();
  if (!c || rumble) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 2);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 180;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = 38;
  const og = c.createGain();
  og.gain.value = 0.08;
  const g = c.createGain();
  g.gain.value = 0.0001;
  src.connect(f).connect(g);
  o.connect(og).connect(g);
  g.connect(master);
  src.start();
  o.start();
  rumble = { src, f, o, og, g };
}

export function rumbleSet(h) {
  if (!rumble || !ctx) return;
  const t = ctx.currentTime;
  rumble.g.gain.cancelScheduledValues(t);
  rumble.f.frequency.cancelScheduledValues(t);
  rumble.o.frequency.cancelScheduledValues(t);
  rumble.g.gain.setTargetAtTime(0.05 + h * 0.6, t, 0.05);
  rumble.f.frequency.setTargetAtTime(160 + h * 1400, t, 0.05);
  rumble.o.frequency.setTargetAtTime(38 + h * 70, t, 0.05);
}

export function rumbleStop() {
  if (!rumble || !ctx) {
    rumble = null;
    return;
  }
  const r = rumble;
  rumble = null;
  const t = ctx.currentTime;
  r.g.gain.setTargetAtTime(0.0001, t, 0.06);
  setTimeout(() => {
    try {
      r.src.stop();
      r.o.stop();
      r.src.disconnect(); r.f.disconnect(); r.o.disconnect(); r.og.disconnect(); r.g.disconnect();
    } catch {
      /* already stopped */
    }
  }, 300);
}
