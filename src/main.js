import { T, LANGS, HTML_LANG } from './data/i18n.js';
import { bar, app, foot } from './view.js';
import { openHatch } from './hatch.js';
import { starCursor } from './cursor.js';
import { soundOn, setSound, unlock } from './sound.js';

const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)], B = document.body;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = x => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

/* Archivos que aún no están: se marca el hueco en lugar de mostrar un error. */
document.addEventListener('error', e => {
  const n = e.target;
  if (n.tagName === 'IMG' || n.tagName === 'VIDEO') n.parentElement.classList.add('missing');
}, true);

$('bar').innerHTML = bar; $('app').innerHTML = app; $('foot').innerHTML = foot;

/* ---------- idioma ---------- */
const LK = 'izan:idioma';
function detect() {
  const s = store.get(LK); if (LANGS.includes(s)) return s;
  for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || '']) {
    const p = l.toLowerCase().split('-')[0];
    if (p === 'ca' || p === 'va') return 'va';
    if (p === 'es') return 'es';
    if (p === 'en') return 'en';
  }
  return 'en';
}
let lang = detect();
const tr = k => T[k][LANGS.indexOf(lang)];
const num = (v, d, dot) => { const s = v.toFixed(d); return dot || lang === 'en' ? s : s.replace('.', ','); };
const showN = n => { n.textContent = num(n._v ?? +n.dataset.n, +n.dataset.d, 'dot' in n.dataset); };

function setLang(l, save) {
  lang = l; if (save) store.set(LK, l);
  document.documentElement.lang = HTML_LANG[l];
  for (const n of $$('[data-i]')) n.innerHTML = tr(n.dataset.i);
  for (const n of $$('[data-aria]')) n.setAttribute('aria-label', tr(n.dataset.aria));
  for (const n of $$('[data-alt]')) n.alt = tr(n.dataset.alt);
  for (const n of $$('[data-logo]')) n.alt = tr('logoOf').replace('{}', n.dataset.logo);
  for (const n of $$('[data-title]')) { n.title = tr(n.dataset.title); n.hidden = n.dataset.orig === l; }
  for (const n of $$('[data-lang]')) n.setAttribute('aria-pressed', n.dataset.lang === l);
  $$('[data-n]').forEach(showN);
  labels();
}
const labels = () => {
  document.title = tr(state.route === 'coheteria' ? 'titleR' : 'title');
  document.querySelector('meta[name=description]').content = tr('desc');
  const s = $('snd'); s.setAttribute('aria-pressed', soundOn()); s.setAttribute('aria-label', tr(soundOn() ? 'soundOn' : 'soundOff')); s.title = s.getAttribute('aria-label');
  $('burger').setAttribute('aria-label', tr($('menu').hidden ? 'menuOpen' : 'menuClose'));
  $('pp').setAttribute('aria-label', tr($('au').paused ? 'play' : 'pause'));
};

/* Cambio de idioma: la vista se apaga, un haz cruza la pantalla y vuelve en el nuevo idioma. */
const sweep = () => { if (!still) $('sweep').animate([{ transform: 'translateX(-60vw) skewX(-14deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .7 }, { transform: 'translateX(130vw) skewX(-14deg)', opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.4,0,.3,1)' }); };
let turning = 0;
async function changeLang(l) {
  const my = ++turning, app = $('app');
  if (still) return setLang(l, true);
  sweep();
  await app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished;
  if (my !== turning) return;
  setLang(l, true); onScroll();
  app.getAnimations().forEach(a => a.cancel());
  app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
}

/* ---------- escena ---------- */
const state = { d: 0, in: 0, mx: 0, my: 0, still, route: 'home', force: /[?&]3d\b/.test(location.search) };
let scene = null;
async function bootScene() {
  const weak = !state.force && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || navigator.connection?.saveData);
  try {
    if (weak || /[?&]2d\b/.test(location.search)) throw 0;
    const { createScene } = await import('./scene.js');
    scene = createScene($('gl'), state); B.classList.add('gl');
    $('gl').addEventListener('webglcontextlost', () => { scene = null; B.classList.remove('gl'); });
  } catch { scene = null; B.classList.remove('gl'); }
}
let visible = true;
const loop = ms => { if (visible && !document.hidden) scene?.render(ms); requestAnimationFrame(loop); };
const draw = () => { if (still && visible) scene?.render(performance.now()); };

function onScroll() {
  const y = scrollY, vh = innerHeight, home = state.route === 'home';
  const span = home ? (still ? vh : $('inicio').offsetHeight * 1.12) : document.querySelector('.rhero').offsetHeight;
  const d = state.d = cl(y / span);
  visible = home ? y < $('inicio').offsetHeight : y < span;
  $('space').style.visibility = visible ? '' : 'hidden';
  $('space').style.setProperty('--d', d);
  $('haze').style.opacity = home ? .3 * sm(.55, 1, d) : 0; /* nunca llega a tapar la Luna: eso lo hace el contenido al subir */
  const h = document.querySelector('.stage'); if (home) { h.style.setProperty('--o', 1 - sm(.05, .3, d)); h.style.setProperty('--y', -d * 120 + 'px'); h.style.visibility = d > .4 ? 'hidden' : ''; }
  B.dataset.tone = (home ? $('inicio').offsetHeight - y > 64 + vh * .2 : d < .93) ? 'dark' : 'light';
  B.dataset.sky = visible && d < (home ? .5 : .9) ? 1 : 0;
  $('prog').style.transform = `scaleX(${cl(y / Math.max(1, document.documentElement.scrollHeight - vh))})`;
  draw();
}

/* ---------- rutas ---------- */
let token = 0;
/* Un único <h1> en la página: el de la vista que se está mostrando. */
const soleH1 = () => { for (const [id, on] of [['home', state.route === 'home'], ['rockets', state.route !== 'home']]) {
  const o = $(id).querySelector('.ttl'), tag = on ? 'H1' : 'P'; if (o.tagName === tag) continue;
  const n = document.createElement(tag); for (const a of o.attributes) n.setAttribute(a.name, a.value); n.append(...o.childNodes); o.replaceWith(n);
} };
async function route(first) {
  const h = location.hash.slice(1), to = h === 'coheteria' ? 'coheteria' : 'home', my = ++token;
  menu(false);
  const target = to === 'home' ? $(h) : null;
  if (to !== state.route || first) {
    const app = $('app');
    if (!first) sweep();
    if (!first && !still) await app.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${to === 'home' ? 24 : -24}px)` }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished;
    if (my !== token) return;
    state.route = to; B.dataset.route = to;
    $('home').hidden = to !== 'home'; $('rockets').hidden = to === 'home'; soleH1();
    if (to === 'coheteria') $$('video[data-src]').forEach(v => { v.poster = v.dataset.poster; v.src = v.dataset.src; v.removeAttribute('data-src'); });
    else $$('#rockets video').forEach(v => v.pause());
    labels();
    if (target && h !== 'inicio') target.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
    onScroll();
    app.getAnimations().forEach(a => a.cancel());
    if (!first) {
      if (!still) app.animate([{ opacity: 0, transform: `translateY(${to === 'home' ? -24 : 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      const f = to === 'coheteria' ? document.querySelector('.rhero .ttl') : target; if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
    }
  } else if (to === 'home') { if (!h || h === 'inicio') scrollTo({ top: 0 }); else target?.scrollIntoView(); }
}
addEventListener('hashchange', () => route());
/* volver a pulsar el mismo enlace también desplaza */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });

/* ---------- barra ---------- */
function menu(open) { $('menu').hidden = !open; $('burger').setAttribute('aria-expanded', open); B.classList.toggle('mopen', open); labels(); }
$('burger').onclick = () => menu($('menu').hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('burger').focus(); } });
$('bar').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== lang) changeLang(b.dataset.lang); });
$('snd').onclick = () => { setSound(!soundOn()); labels(); };
$$('.totop').forEach(b => { b.onclick = () => scrollTo({ top: 0 }); });
const nav = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) $$('#bar nav a').forEach(a => a.toggleAttribute('data-now', a.hash === '#' + e.target.id)); }, { rootMargin: '-45% 0px -50%' });
$$('#home section[id]').forEach(s => nav.observe(s));

/* ---------- escotilla y sonido ---------- */
const prog = v => { state.in = v; $('space').style.setProperty('--in', v); draw(); };
/* La escotilla se abre en cada carga; también si el navegador recupera la página de su caché. */
addEventListener('pageshow', e => { if (e.persisted) openHatch(prog); });
const first = () => { unlock(); for (const e of ['pointerdown', 'keydown', 'touchend']) removeEventListener(e, first, true); };
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, first, true);

/* ---------- aparición, contadores ---------- */
const count = n => {
  if (still || n._run) return; n._run = 1; const to = +n.dataset.n, t0 = performance.now();
  const f = now => { const p = cl((now - t0) / 1300); n._v = to * (1 - Math.pow(1 - p, 4)); if (p === 1) n._v = to; showN(n); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const io = new IntersectionObserver(es => {
  es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--dl', i * 80 + 'ms'); e.target.classList.add('seen'); $$('[data-n]', e.target).forEach(count); io.unobserve(e.target); });
}, { threshold: .12, rootMargin: '99999px 0px -6% 0px' });
$$('.rv').forEach(n => io.observe(n));

/* ---------- inclinación de paneles ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !still) {
  addEventListener('pointermove', e => { state.mx = e.clientX / innerWidth * 2 - 1; state.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  for (const n of $$('.tilt')) {
    const k = n.classList.contains('foto') ? 9 : 2.6;
    n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      n.style.setProperty('--ry', (x - .5) * k * 2 + 'deg'); n.style.setProperty('--rx', (.5 - y) * k * 2 + 'deg'); n.style.setProperty('--gx', x * 100 + '%'); n.style.setProperty('--gy', y * 100 + '%'); });
    n.addEventListener('pointerleave', () => { n.style.setProperty('--ry', '0deg'); n.style.setProperty('--rx', '0deg'); });
  }
}

starCursor();

/* ---------- reproductor ---------- */
{
  const a = $('au'), p = $('player'), bars = $$('.wavebox i'), mm = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––';
  const ready = ok => { p.classList.toggle('missing', !ok); for (const i of ['pp', 'seek', 'vol']) $(i).disabled = !ok; $('dl').toggleAttribute('inert', !ok); $('dl').setAttribute('aria-disabled', !ok); };
  const paint = () => { const q = a.duration ? a.currentTime / a.duration : 0; $('cur').textContent = mm(a.currentTime); $('dur').textContent = mm(a.duration); if (!p._drag) $('seek').value = q * 1000;
    $('seek').style.setProperty('--p', $('seek').value / 10 + '%'); $('seek').setAttribute('aria-valuetext', `${mm(a.currentTime)} / ${mm(a.duration)}`); bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < q)); };
  ready(!a.error && a.networkState !== 3);
  a.onerror = () => ready(false); a.onloadedmetadata = () => { ready(true); paint(); };
  a.ontimeupdate = paint; a.onplay = a.onpause = a.onended = () => { p.classList.toggle('playing', !a.paused); labels(); };
  $('pp').onclick = () => a.paused ? a.play().catch(() => ready(false)) : a.pause();
  $('seek').oninput = () => { p._drag = true; if (a.duration) a.currentTime = $('seek').value / 1000 * a.duration; paint(); p._drag = false; };
  const v = () => { a.volume = $('vol').value / 100; $('vol').style.setProperty('--p', $('vol').value + '%'); }; $('vol').oninput = v; v();
}

/* ---------- arranque ---------- */
history.scrollRestoration = 'manual';
setLang(lang); route(true);
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { scene?.resize(); onScroll(); });
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all([bootScene(), document.fonts.ready]), wait(3500)]);
  if (!still) requestAnimationFrame(loop);
  await unlock(60);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  B.classList.add('ready');
  const ok = await openHatch(prog); B.classList.toggle('nosound', !ok);
})();
