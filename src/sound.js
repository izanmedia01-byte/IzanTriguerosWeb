/* Sonido de la escotilla (0,80 s), sintetizado con la Web Audio API.
   Tres capas sobre el mismo reloj que la animación:
     0,00–0,24 s  pulso grave de activación
     0,20–0,38 s  clac metálico de los cierres
     0,35–0,80 s  siseo neumático + servo                                */
import { ASSETS } from './data/assets.js';

const KEY = 'izan:sonido';
let ctx = null, master = null, noise = null, custom = null, playing = [];
let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch {}

export const soundOn = () => on;
export function setSound(v) {
  on = v;
  try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch {}
  if (v) unlock(); else stop();
}

function boot() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = .55;
  master.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (ASSETS.audio.escotilla)
    fetch(ASSETS.audio.escotilla).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(b => ctx.decodeAudioData(b)).then(b => { custom = b; }).catch(() => {});
  return ctx;
}

/* Devuelve true si el navegador permite sonar ahora. Nunca espera más de `ms`. */
export async function unlock(ms = 120) {
  if (!on || !boot()) return false;
  if (ctx.state !== 'running')
    await Promise.race([ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, ms))]);
  return ctx.state === 'running';
}

export function stop() {
  for (const n of playing) try { n.stop(); } catch {}
  playing = [];
}

const env = (t, pts, out = master) => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(.0001, t);
  for (const [dt, v] of pts) g.gain.linearRampToValueAtTime(Math.max(v, .0001), t + dt);
  g.connect(out);
  return g;
};
const osc = (type, t, dur, freqs, out) => {
  const o = ctx.createOscillator(); o.type = type;
  freqs.forEach(([dt, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f, t + dt) : o.frequency.setValueAtTime(f, t + dt));
  o.connect(out); o.start(t); o.stop(t + dur); playing.push(o);
};
const filt = (type, f, q, out) => {
  const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out);
  return b;
};
const hiss = (t, dur, out) => {
  const s = ctx.createBufferSource(); s.buffer = noise; s.connect(out); s.start(t, Math.random() * .1, dur); playing.push(s);
};

/* Solo programa el sonido si el contexto ya está activo: así nunca suena tarde. */
export function hatchSound() {
  if (!on || !ctx || ctx.state !== 'running') return false;
  stop();
  const t = ctx.currentTime + .005;
  if (custom) {
    const s = ctx.createBufferSource(); s.buffer = custom; s.connect(master); s.start(t); playing.push(s);
    return true;
  }
  /* 1. activación */
  const g1 = env(t, [[.04, .75], [.14, .5], [.25, 0]]);
  osc('sine', t, .26, [[0, 46], [.2, 64]], g1);
  osc('sawtooth', t, .26, [[0, 92], [.2, 126]], filt('lowpass', 260, 1, env(t, [[.05, .3], [.24, 0]])));

  /* 2. cierres: golpe principal y asiento final */
  for (const [dt, k] of [[.215, 1], [.345, .5]]) {
    const a = t + dt;
    hiss(a, .03, filt('bandpass', 2600, .9, env(a, [[.001, .9 * k], [.022, 0]])));
    osc('sine', a, .09, [[0, 170], [.07, 62]], env(a, [[.002, .8 * k], [.085, 0]]));
    for (const [f, v, len] of [[412, .2, .1], [1130, .13, .075], [1870, .09, .055], [2960, .05, .04]])
      osc('sine', a, len + .01, [[0, f], [len, f * .985]], env(a, [[.001, v * k], [len, 0]]));
  }

  /* 3. despresurización y deslizamiento */
  const h = t + .35, bp = filt('bandpass', 4600, .7, env(h, [[.05, .2], [.2, .11], [.45, 0]]));
  bp.frequency.setValueAtTime(4600, h); bp.frequency.exponentialRampToValueAtTime(1300, h + .44);
  hiss(h, .45, bp);
  osc('sawtooth', h, .45, [[0, 96], [.12, 168], [.44, 84]], filt('lowpass', 620, 2, env(h, [[.06, .1], [.28, .07], [.44, 0]])));
  return true;
}
