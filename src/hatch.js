/* Escotilla: 0,80 s exactos con la Web Animations API.
   0,00–0,25 sellado · 0,20–0,40 giro de cierres · 0,35–0,80 apertura */
import { hatchSound } from './sound.js';

const MS = 800, still = matchMedia('(prefers-reduced-motion:reduce)');
const el = document.getElementById('hatch'), body = document.body;
let busy = false;
const at = ms => ms / MS;

export async function openHatch(onProgress) {
  if (busy) return; busy = true;
  body.classList.add('sealed'); el.hidden = false;
  if (still.matches) {
    onProgress(1); body.classList.remove('sealed');
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished;
    el.hidden = true; el.getAnimations({ subtree: true }).forEach(a => a.cancel()); busy = false;
    return false;
  }
  const o = { duration: MS, fill: 'both' }, all = [];
  const go = (sel, kf) => el.querySelectorAll(sel).forEach(n => all.push(n.animate(kf, o)));

  go('.beam', [
    { transform: 'scaleY(0)', opacity: 0, easing: 'cubic-bezier(.2,.7,.2,1)' },
    { transform: 'scaleY(1)', opacity: 1, offset: at(220) },
    { transform: 'scaleY(1)', opacity: 1, offset: at(350), easing: 'ease-out' },
    { transform: 'scaleY(1) scaleX(14)', opacity: 0, offset: at(520) }, { transform: 'scaleY(1) scaleX(14)', opacity: 0 }]);
  const r0 = 'perspective(500px) rotateX(0deg) rotateZ(0deg)', r1 = 'perspective(500px) rotateX(0deg) rotateZ(90deg)';
  go('.rotor', [
    { transform: r0, filter: 'brightness(1)' },
    { transform: r0, filter: 'brightness(1)', offset: at(205), easing: 'cubic-bezier(.6,0,.2,1)' },
    { transform: 'perspective(500px) rotateX(16deg) rotateZ(56deg)', filter: 'brightness(1.9)', offset: at(290), easing: 'cubic-bezier(.3,0,.2,1.3)' },
    { transform: r1, filter: 'brightness(1.1)', offset: at(375) }, { transform: r1, filter: 'brightness(1)' }]);
  for (const [s, k] of [['.l', -1], ['.r', 1]]) go('.door' + s, [
    { transform: 'translateX(0) rotateY(0deg)' },
    { transform: 'translateX(0) rotateY(0deg)', offset: at(350), easing: 'cubic-bezier(.3,.05,.12,1)' },
    { transform: `translateX(${k * 104}%) rotateY(${k * -9}deg)` }]);

  /* textos de la portada, escalonados y terminados en 0,80 s */
  document.querySelectorAll('.view:not([hidden]) .in').forEach((n, i) => all.push(n.animate(
    [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
    { duration: 260, delay: Math.min(400 + i * 28, 540), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })));

  const sounded = hatchSound();
  body.classList.remove('sealed');
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, Math.max(0, (now - t0 - 350) / 450));
    onProgress(1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(tick);
  };
  onProgress(0); requestAnimationFrame(tick);
  await Promise.all(all.map(a => a.finished.catch(() => {})));
  el.hidden = true; all.forEach(a => a.cancel()); onProgress(1); busy = false;
  return sounded;
}
