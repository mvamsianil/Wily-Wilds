import type { Air } from './data';
import { save } from './store';

/** All sounds are synthesized, so there are no audio files to license or download. */
let ctx: AudioContext | null = null;
let out: GainNode;
let noiseBuf: AudioBuffer;
let ambient: { stop: () => void } | null = null;

export function unlock() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyMute();
  }
  if (ctx.state === 'suspended') void ctx.resume();
}
export const applyMute = () => ctx && out.gain.setTargetAtTime(save.muted ? 0 : 0.8, ctx.currentTime, 0.03);
export const suspend = () => void ctx?.suspend();
export const resume = () => void ctx?.resume();

function chain(pan: number, vol: number, at: number, dur: number, attack = 0.005) {
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  const p = ctx!.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  g.connect(p).connect(out);
  return g;
}
function tone(f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0, pan = 0) {
  if (!ctx) return;
  const at = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur);
  o.connect(chain(pan, vol, at, dur));
  o.start(at);
  o.stop(at + dur + 0.05);
}
function hiss(freq: number, dur: number, vol: number, q = 1, delay = 0, pan = 0, type: BiquadFilterType = 'bandpass') {
  if (!ctx) return;
  const at = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  s.connect(f).connect(chain(pan, vol, at, dur, 0.01));
  s.start(at, Math.random());
  s.stop(at + dur + 0.05);
}

/** Each sound takes a pan from -1 (left) to 1 (right), so the player can hear where the creature is. */
export const sfx = {
  click: () => tone(620, 880, 0.08, 0.2, 'triangle'),
  shoot: () => {
    hiss(1600, 0.16, 0.5, 0.7);
    tone(420, 90, 0.14, 0.35, 'triangle');
  },
  empty: () => tone(180, 120, 0.09, 0.25, 'square'),
  thud: (pan = 0) => {
    tone(170, 60, 0.14, 0.45, 'sine', 0, pan);
    hiss(700, 0.09, 0.3, 1, 0, pan);
  },
  step: (pan = 0) => hiss(420, 0.05, 0.22, 1.4, 0, pan),
  hit: (pan = 0) => {
    tone(520, 1250, 0.09, 0.35, 'triangle', 0, pan);
    tone(1250, 700, 0.18, 0.3, 'triangle', 0.09, pan);
  },
  pant: (pan = 0) => [0, 0.32, 0.64].forEach((d) => hiss(1300, 0.2, 0.24, 2, d, pan)),
  slurp: (pan = 0) => [0, 0.16, 0.32].forEach((d) => tone(330, 760, 0.1, 0.18, 'sine', d, pan)),
  munch: (pan = 0) => [0, 0.17, 0.34].forEach((d) => hiss(900, 0.08, 0.32, 1.5, d, pan)),
  clink: (pan = 0) => [1900, 2850].forEach((f) => tone(f, f * 0.96, 0.22, 0.12, 'sine', 0, pan)),
  /** Making fun of a miss */
  laugh: (pan = 0) => [0, 0.13, 0.26, 0.39, 0.52].forEach((d, i) => tone(880 - i * 45, 640 - i * 35, 0.1, 0.2, 'triangle', d, pan)),
  tongue: (pan = 0) => [0, 0.07, 0.14, 0.21, 0.28, 0.35].forEach((d) => tone(170, 120, 0.06, 0.12, 'sawtooth', d, pan)),
  wave: (pan = 0) => {
    tone(620, 830, 0.16, 0.2, 'sine', 0, pan);
    tone(830, 620, 0.26, 0.2, 'sine', 0.2, pan);
  },
  grab: (pan = 0) => [660, 990].forEach((f, i) => tone(f, f * 1.05, 0.12, 0.18, 'triangle', i * 0.08, pan)),
  /** Help floats into view, and is hit */
  chime: (pan = 0) => [1047, 1319].forEach((f, i) => tone(f, f, 0.3, 0.1, 'sine', i * 0.12, pan)),
  power: (pan = 0) => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 0.2, 'triangle', i * 0.06, pan)),
  toss: () => hiss(900, 0.22, 0.2, 0.6),
  horn: (pan = 0) => [392, 494].forEach((f) => tone(f, f, 0.45, 0.07, 'sawtooth', 0, pan)),
  motor: (pan = 0) => tone(70, 95, 1.1, 0.12, 'sawtooth', 0, pan),
  star: (i: number) => [0, 7].forEach((n) => tone(523 * 2 ** ((i * 4 + n) / 12), 523 * 2 ** ((i * 4 + n) / 12), 0.4, 0.22, 'triangle')),
  win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(392 * 2 ** (n / 12), 392 * 2 ** (n / 12), 0.45, 0.25, 'triangle', i * 0.11)),
  lose: () => [7, 4, 0].forEach((n, i) => tone(262 * 2 ** (n / 12), 255 * 2 ** (n / 12), 0.4, 0.22, 'triangle', i * 0.2)),
};

/** A quiet bed of sound for each place. */
export function ambience(air: Air | null) {
  ambient?.stop();
  ambient = null;
  if (!ctx || !air) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = { nature: 700, street: 260, room: 150, crowd: 620, sea: 480, wind: 900, space: 110 }[air];
  const g = ctx.createGain();
  g.gain.value = { nature: 0.035, street: 0.1, room: 0.12, crowd: 0.06, sea: 0.09, wind: 0.035, space: 0.2 }[air];
  s.connect(f).connect(g).connect(out);
  s.start();
  const timer = setInterval(() => {
    if (ctx?.state !== 'running') return;
    const pan = Math.random() * 1.6 - 0.8;
    if (air === 'nature') {
      const b = 1900 + Math.random() * 1700;
      for (let i = 0; i < 2 + Math.random() * 3; i++) tone(b, b * (Math.random() < 0.5 ? 1.3 : 0.8), 0.09, 0.045, 'sine', i * 0.13, pan);
    } else if (air === 'street') {
      if (Math.random() < 0.4) tone(330, 325, 0.3, 0.018, 'sawtooth', 0, pan);
    } else if (air === 'crowd') {
      // Clapping, and now and then a cheer
      if (Math.random() < 0.5) for (let i = 0; i < 5; i++) hiss(1500, 0.05, 0.05, 1.2, i * 0.19 + (i > 1 ? 0.1 : 0), pan);
      else hiss(900, 1.6, 0.05, 0.8, 0, pan);
    } else if (air === 'sea' || air === 'wind') {
      hiss(air === 'sea' ? 600 : 1100, 2, air === 'sea' ? 0.07 : 0.04, air === 'sea' ? 0.6 : 3, 0, pan);
      if (air === 'sea' && Math.random() < 0.4) [0, 0.25].forEach((d) => tone(1500, 1050, 0.2, 0.03, 'sine', d, pan));
    } else if (air === 'space') tone(300 + Math.random() * 900, 500, 0.5, 0.02, 'sine', 0, pan);
    else for (const d of [0, 0.5]) tone(1900 - d * 500, 1500, 0.03, 0.05, 'square', d, 0.4);
  }, 2300);
  ambient = {
    stop: () => {
      clearInterval(timer);
      s.stop();
    },
  };
}
