/* Cursor de estrella de 4 puntas. Solo se activa al mover un ratón real;
   en pantallas táctiles no se crea nada visible ni se oculta el puntero. */
const HOT = 'a,button,input,label,.link .panel,video', DARK = '.tele,.plate.sky,.aplogo,.video,#menu,.btn,.play';
const NODARK = '.player.missing .btn';

export function starCursor() {
  const mq = matchMedia('(hover:hover) and (pointer:fine)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement, body = document.body;
  const star = document.createElement('div'); star.id = 'star'; star.setAttribute('aria-hidden', 'true');
  star.innerHTML = '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13"/><path d="M15 2C15.900 10.500 19.500 14.100 28 15C19.500 15.900 15.900 19.500 15 28C14.100 19.500 10.500 15.900 2 15C10.500 14.100 14.100 10.500 15 2Z"/></svg>';
  const sparks = Array.from({ length: 7 }, () => { const s = document.createElement('i'); s.className = 'spark'; s.setAttribute('aria-hidden', 'true'); return s; });
  body.append(...sparks, star);
  let tx = 0, ty = 0, x = 0, y = 0, lx = 0, ly = 0, live = false, run = false, last = 0, k = 0, check = 0;

  const read = () => {
    const n = document.elementFromPoint(tx, ty); if (!n) return;
    const inBar = n.closest('#bar'), sky = inBar ? body.dataset.tone === 'dark' : !n.closest('.surface,#foot') && body.dataset.sky === '1';
    const lt = !!(sky || (n.closest(DARK) && !n.closest(NODARK)));
    star.classList.toggle('lt', lt); star.classList.toggle('on', !!n.closest(HOT));
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const f = still ? 1 : 1 - Math.exp(-dt * 26);
    x += (tx - x) * f; y += (ty - y) * f;
    star.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (!still && Math.hypot(x - lx, y - ly) > 26) {
      const s = sparks[k++ % sparks.length]; s.className = 'spark' + (star.classList.contains('lt') ? ' lt' : '');
      s.animate([{ transform: `translate3d(${lx}px,${ly}px,0) scale(1)`, opacity: .5 }, { transform: `translate3d(${lx}px,${ly + 5}px,0) scale(.1)`, opacity: 0 }], { duration: 420, easing: 'ease-out' });
      lx = x; ly = y;
    }
    if (now - check > 90) { check = now; read(); } /* también cambia al hacer scroll sin mover el ratón */
    if (live) requestAnimationFrame(frame); else run = false;
  };
  const off = () => { live = false; root.classList.remove('starry'); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !mq.matches) return off();
    tx = e.clientX; ty = e.clientY;
    if (!live) { x = lx = tx; y = ly = ty; live = true; root.classList.add('starry'); }
    if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); }
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') off(); else star.classList.add('dn'); }, { passive: true });
  addEventListener('pointerup', () => star.classList.remove('dn'), { passive: true });
  root.addEventListener('mouseleave', off);
}
