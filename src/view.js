/* Plantillas. Cada texto lleva data-i="clave" y se rellena en setLang(). */
import { ASSETS, LINKS, SIZES } from './data/assets.js';

const t = (k, tag = 'span', c = '') => `<${tag} data-i="${k}"${c && ` class="${c}"`}></${tag}>`;
const I = {
  right: '<path d="M4 12h16M14 6l6 6-6 6"/>', left: '<path d="M20 12H4M10 6l-6 6 6 6"/>', down1: '<path d="M12 4v16M6 14l6 6 6-6"/>', up: '<path d="M12 20V4M6 10l6-6 6 6"/>',
  out: '<path d="M7 17L17 7M8 7h9v9"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>', menu: '<path d="M4 8h16M4 16h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  snd: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>', wave: '<path d="M15.5 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>', mute: '<path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  play: '<path d="M6 3l15 9-15 9z"/>',
};
export const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${[].concat(k).map(x => I[x]).join('')}</svg>`;
const n = (v, d = 0) => `<span data-n="${v}" data-d="${d}"></span>`;
const panel = (inner, c = '', tag = 'article', a = '') => `<div class="pw rv ${c}"><${tag} class="panel" ${a}>${inner}</${tag}></div>`;
const wh = k => `width="${SIZES[k][0]}" height="${SIZES[k][1]}" decoding="async"`;
const logo = (k, name) => `<span class="logo ${k}"><img src="${ASSETS.logos[k]}" ${wh(k)} loading="lazy" data-logo="${name}"><b>${name}</b></span>`;
const ext = (href, k, c) => `<a class="${c}" href="${href}" target="_blank" rel="noopener noreferrer">${t(k)}${ico('out')}${t('newTab', 'span', 'sr')}</a>`;
const video = (k, label) => `<figure class="video"><video data-src="${ASSETS.videos[k]}" data-poster="${ASSETS.portadas[k]}" controls playsinline preload="metadata" data-aria="${label}"></video><figcaption>${ico('play')}${t('videoSoon')}</figcaption></figure>`;

export const NAV = [['inicio', 'home'], ['proyectos', 'projects'], ['news', 'news'], ['formacion', 'education'], ['idiomas', 'languages'], ['premios', 'awards']];
const langs = `<div class="langs" role="group" data-aria="langLabel">${[['en', 'English'], ['va', 'Valencià'], ['es', 'Castellano']].map(([l, f]) => `<button type="button" data-lang="${l}" aria-label="${f}">${l.toUpperCase()}</button>`).join('')}</div>`;
const links = NAV.map(([h, k]) => `<a href="#${h}" data-i="${k}"></a>`).join('');

export const bar = `<i id="prog" aria-hidden="true"></i><a class="brand" href="#inicio">Izan Trigueros</a>
<nav class="wide" data-aria="navLabel">${links}</nav>
<div class="tools"><button type="button" id="snd" class="ib">${ico(['snd', 'wave'])}${ico(['snd', 'mute'])}</button>${langs}
<button type="button" id="burger" class="ib" aria-expanded="false" aria-controls="menu">${ico('menu')}${ico('close')}</button></div>
<div id="menu" hidden><nav data-aria="navLabel">${links}</nav>${langs}</div>`;

const hero = `<section id="inicio" class="drop"><div class="stage"><div class="hero wrap">
<div class="txt"><p class="tag in" data-i="tag"></p><h1 class="ttl in">Izan Trigueros Sanfélix</h1><p class="loc in" data-i="place"></p><p class="sub in" data-i="sub"></p>
<div class="acts in"><a class="btn" href="#proyectos">${t('more')}${ico('down1')}</a></div></div>
<div class="orb in"><div class="foto tilt"><i class="ring"></i><div class="pic"><img src="${ASSETS.foto}" ${wh('foto')} fetchpriority="high" data-alt="photoAlt"><span class="soon"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="27"/><path d="M40 4v16M40 60v16M4 40h16M60 40h16"/></svg>${t('photoSoon')}</span></div></div></div>
</div><a class="descend in" href="#proyectos"><i></i>${t('descend')}</a></div></section>`;

const press = `<a class="press" href="#news" data-aria="pressAria"><span class="wrap rv">${t('press', 'span', 'pl')}${[['mediterraneo', 'El Periódico Mediterráneo'], ['elmundo', 'El Mundo'], ['apunt', 'À Punt']].map(([k, n]) => logo(k, n)).join('')}</span></a>`;

const projects = `<section id="proyectos" class="wrap sec"><h2 class="rv" data-i="projects"></h2><div class="two">
${panel(`<div class="plate cov"><img src="${ASSETS.lnaPortada}" ${wh('lnaPortada')} loading="lazy" data-alt="lnaAlt"><b>LNA Space</b></div><h3>LNA Space — Argos</h3><p class="role" data-i="lnaRole"></p><p data-i="lnaText"></p>
<dl class="figs"><div><dt data-i="lnaM1"></dt><dd><small data-i="over"></small> ${n(24)} h</dd></div><div><dt data-i="lnaM2"></dt><dd><small data-i="over"></small> ${n(250)} °C</dd></div></dl>
${ext(LINKS.lna, 'lnaCta', 'btn')}`, 'tilt')}
${panel(`<div class="plate sky"><svg class="arc" viewBox="0 0 400 190" aria-hidden="true"><path class="g" d="M0 172H400M0 24H400"/><path class="p" pathLength="1" d="M46 172C92 32 130 24 178 24C246 24 300 96 348 172"/><circle cx="178" cy="24" r="5"/></svg></div><h3><a class="cover" href="#coheteria" data-i="rkTitle"></a></h3><p data-i="rkText"></p>
<dl class="figs"><div><dt data-i="rkM"></dt><dd>${n(407)} m</dd></div></dl><span class="btn">${t('rkCta')}${ico('right')}</span>`, 'tilt link')}
</div></section>`;

const education = `<section id="formacion" class="wrap sec"><h2 class="rv" data-i="eduTitle"></h2>
${panel(`<div class="who">${logo('huntington', 'Huntington High School')}<h3 data-i="hhsName"></h3><p class="mono">2026–2027</p><p data-i="hhsCourse"></p><p>Beca Fundación Amancio Ortega</p></div><p class="big"><small>GPA</small><b><span data-n="4" data-d="1" data-dot></span><em> / 4.0</em></b></p>`, 'edu tilt')}
${panel(`<div class="who">${logo('peris', 'IES Miquel Peris i Segarra')}<h3 data-i="iesName"></h3><p class="mono">2022–2026</p><p data-i="iesCourse"></p></div><p class="big"><small data-i="esoAvg"></small><b>${n(9.95, 2)}<em> / 10</em></b></p>`, 'edu tilt')}</section>`;

/* Medidor de nivel: 60 marcas en 270°, diez por nivel (A1 → C2). */
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const gauge = (v, code, sub) => {
  const P = (deg, r) => { const a = (deg + 135) * Math.PI / 180; return [(150 + Math.cos(a) * r).toFixed(1), (150 + Math.sin(a) * r).toFixed(1)]; };
  const ticks = Array.from({ length: 60 }, (_, i) => { const d = i / 59 * 270, [a, b] = P(d, 108), [c, e] = P(d, i % 10 ? 126 : 131); return `<path class="${i < v * 10 ? 'on' : ''}" style="--i:${i}" d="M${a} ${b}L${c} ${e}"/>`; }).join('');
  const names = LV.map((l, i) => { const [x, y] = P(i * 45 + 22.5, 143); return `<text x="${x}" y="${y}" class="${i + 1 <= v ? 'on' : ''}">${l}</text>`; }).join('');
  return `<div class="gauge" style="--to:${v / 6 * 270}deg"><svg viewBox="-4 -4 308 292" aria-hidden="true"><circle cx="150" cy="150" r="96"/>${ticks}${names}<g class="hand"><path d="M61 212l-9.500 6.700"/><circle cx="67.200" cy="207.900" r="4.500"/></g></svg><div class="code mono">${code}${sub && t(sub, 'small')}</div></div>`;
};
const lan = (k, v, code, sub, lvl, note = '') => `<li class="rv">${gauge(v, code, sub)}<div><h3 data-i="${k}"></h3>${lvl && `<p class="mono" data-i="${lvl}"></p>`}${note && t(note, 'p', 'note')}</div></li>`;
const nat = t('codeN', 'b', 'nat');
const languages = `<section id="idiomas" class="wrap sec"><h2 class="rv" data-i="lanTitle"></h2><div class="pw tilt"><div class="panel tele"><ul>${lan('lEs', 6, nat, 'gaugeN', 'native')}${lan('lVa', 6, nat, 'gaugeN', 'native')}${lan('lEn', 4.5, '<b>B2+</b>', '', '', 'enNote')}</ul></div></div>
<h3 class="subh rv" data-i="certTitle"></h3><div class="certs">
${[['<h4 data-i="camName"></h4>', 'camDate'], ['<h4>Python Start — Algorithmics Academy</h4>', 'pyDate'], ['<h4>Robotix Castellón</h4>', 'rbText'], ['<h4>Space Camp Valencia</h4>', 'scText', ext(LINKS.spacecamp, 'scCta', 'tl cover')]].map(([h, d, a = '']) => panel(`${h}<div><p class="mono" data-i="${d}"></p>${a}</div>`, a ? 'tilt link' : 'tilt')).join('')}</div></section>`;

const aw = (date, name, k, link = '') => `<li class="rv"><span class="mono">${date}</span><div><h3 lang="es">${name}</h3><p data-i="${k}"></p></div>${link}</li>`;
const awards = `<section id="premios" class="wrap sec"><h2 class="rv" data-i="awTitle"></h2><ol class="aw">
${aw(t('dApr26'), '2.º Premio Vilaciència 2026', 'a1', ext(LINKS.vilaciencia, 'a1Cta', 'tl'))}${aw('2026–2027', 'Beca Fundación Amancio Ortega', 'a2')}${aw(t('dJun25'), 'Diploma de Felicitación 3.º ESO', 'a3')}
${aw('2025', 'Participación en Water Rockets 2025', 'a4')}${aw(t('dJun24'), 'Certificado de Buenas Calificaciones 2.º ESO', 'a5')}${aw(t('dMar24'), '<span lang="ca">Proves Cangur 2024</span>', 'a6')}</ol></section>`;

const HL = ['El sueño americano de Izan: El estudiante de Castellón que cruzará el charco gracias a Amancio Ortega y que sueña con ir al espacio', 'La beca de Amancio Ortega ‘despega’ el sueño por el espacio del castellonense Izan Trigueros'];
const news = `<section id="news" class="wrap sec"><h2 class="rv" data-i="newsTitle"></h2><div class="two">
${HL.map((h, i) => panel(`<div class="shot"><img src="${ASSETS.news['noticia' + (i + 1)]}" ${wh('noticia' + (i + 1))} data-alt="n${i + 1}Alt" loading="lazy">${t('photoSoon', 'span', 'ns')}</div><h3><a class="cover" lang="es" href="${LINKS['noticia' + (i + 1)]}" target="_blank" rel="noopener noreferrer">${h}</a><span class="ol" data-orig="es" data-title="origLang">ES</span></h3><span class="tl">${t('readNews')}${ico('out')}${t('newTab', 'span', 'sr')}</span>`, 'link tilt nw')).join('')}
${panel(`<div class="aplogo">${logo('apunt', 'À Punt')}</div><div class="player" id="player"><h3 data-i="apTitle"></h3>
<div class="wavebox" aria-hidden="true">${Array.from({ length: 56 }, (_, i) => `<i style="--h:${(22 + 70 * Math.abs(Math.sin(i * .9) * Math.sin(i * .37 + 1))).toFixed(0)}%;--k:${(i * 37 % 11) / 10}s"></i>`).join('')}</div>
<div class="ctl"><button type="button" id="pp" class="play">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5l11 7-11 7z"/><path class="b" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>'}</button>
<span class="mono" id="cur">0:00</span><input type="range" id="seek" min="0" max="1000" value="0" data-aria="seek"><span class="mono" id="dur">–:––</span>
<label class="vol">${ico(['snd', 'wave'])}<input type="range" id="vol" min="0" max="100" value="80" data-aria="volume"></label></div>
<div class="row"><a class="btn" id="dl" href="${ASSETS.audio.entrevista}" download>${ico('down')}${t('download')}</a><span class="soon2" data-i="audioSoon"></span></div><audio id="au" src="${ASSETS.audio.entrevista}" preload="metadata"></audio></div>`, 'ap tilt')}</div></section>`;

export const foot = `<div class="wrap foot"><p>Izan Trigueros Sanfélix · ${t('place')}</p><button type="button" class="ghost totop">${t('top')}${ico('up')}</button></div>`;

/* ---------- subpágina ---------- */
const back = `<a class="ghost back in" href="#proyectos">${ico('left')}${t('back')}</a>`;
const row = (k, v) => `<div><dt data-i="${k}"></dt><dd>${v}</dd></div>`;
const rocket = (id, name, year, text, rows) => `<li class="stop rv"><p class="mono when" data-i="${year}"></p>${`<div class="pw"><article class="panel rk"><div><h3>${name}</h3><p data-i="${text}"></p><dl>${rows}</dl></div>${video(id, 'launchVideo')}</article></div>`}</li>`;
/* Barras a escala 0–500 m. `est` = estimación: contorno discontinuo y trama. */
const alt = (name, m, k, est, nose) => `<div class="col ${est ? 'est' : ''}" style="--h:${m / 5}%"><span class="v"><b>${est ? '~' : ''}${n(m)} m</b>${t(k)}</span><i><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 1L98 ${nose}V100H2V${nose}Z"/></svg></i><strong>${name}</strong></div>`;
const rockets = `<section class="rhero"><div class="wrap">${back}<p class="ttl in" tabindex="-1" data-i="rkTitle"></p><p class="in" data-i="rIntro"></p></div></section>
<div class="surface"><section class="wrap sec first"><h2 class="rv" data-i="altTitle"></h2><div class="alts rv">${alt('Xplorer 1', 100, 'altX', 1, 46)}${alt('Beta 1', 407, 'altB', 0, 12)}${alt('Beta 2', 450, 'altC', 1, 11)}</div></section>
<section class="wrap sec"><h2 class="rv" data-i="threeTitle"></h2><ol class="line">
${rocket('xplorer1', 'Xplorer 1', 'x1Year', 'x1Text', row('lDesign', t('x1Design')) + row('lLaunch', t('x1Launch')) + row('lAlt', `<b>~100 m</b> · ${t('x1Alt')}`) + row('lStatus', t('okStatus')))}
${rocket('beta1', 'Beta 1', 'b1Year', 'b1Text', row('lLaunch', t('b1Launch')) + row('lAlt', `<b>407 m</b> · ${t('b1Alt')}`) + row('lStatus', t('okStatus')))}
${rocket('beta2', 'Beta 2', 'b2Year', 'b2Text', row('lLaunch', t('b2Launch')) + row('lAlt', `<b>~450 m</b> · ${t('b2Alt')}`) + row('lStatus', t('b2Status')))}</ol></section>
<section class="wrap sec"><h2 class="rv" data-i="moreTitle"></h2>${panel(`<h3>Water Rockets 2025</h3><p data-i="wrText"></p>`, 'tilt')}
<p class="rv bk2"><a class="btn" href="#proyectos">${ico('left')}${t('back')}</a></p></section></div>`;

export const app = `<div id="home" class="view">${hero}<div class="surface">${press}${projects}${news}${education}${languages}${awards}</div></div><div id="rockets" class="view" hidden>${rockets}</div>`;
