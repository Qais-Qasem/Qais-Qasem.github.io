// The one template behind both pages. page('ar') and page('en') return a complete document.
import { T, LINKS, REELS, COVERS, SHELF } from './content.mjs';
import { ICON, NAME } from './art.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LATIN = /[A-Za-z][\w.+&'’\/-]*(?: [A-Za-z0-9][\w.+&'’\/-]*)*/g;

// Arabic text keeps every Latin run isolated, so punctuation never jumps to the wrong side
const latin = (s) => {
  let out = '', last = 0;
  for (const m of s.matchAll(LATIN)) {
    let run = m[0], tail = '';
    while (/[.\/'’-]$/.test(run)) { tail = run.slice(-1) + tail; run = run.slice(0, -1); }
    out += esc(s.slice(last, m.index)) + `<bdi class="la" lang="en" dir="ltr">${esc(run)}</bdi>` + esc(tail);
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
};
export const rich = (s, lang) =>
  s.split(/(\*[^*]+\*)/).map((part) => {
    const star = /^\*.+\*$/.test(part), body = star ? part.slice(1, -1) : part;
    const html = body.split(/(\{[^}]+\})/).map((p) => /^\{.+\}$/.test(p)
      ? (lang === 'ar' ? `<bdi class="la" dir="ltr">${esc(p.slice(1, -1))}</bdi>` : esc(p.slice(1, -1)))
      : (lang === 'ar' ? latin(p) : esc(p))).join('');
    return star ? `<mark>${html}</mark>` : html;
  }).join('');
const plain = (s) => s.replace(/\*([^*]+)\*/g, '$1').replace(/\{(?!f\}|s\})([^}]+)\}/g, '$1');

export function page(lang, build) {
  const L = lang === 'ar' ? 0 : 1, dir = L ? 'ltr' : 'rtl', up = L ? '../' : '';
  const dict = {}, at = {};
  const add = (k, pair) => { dict[k] = [rich(pair[0], 'ar'), rich(pair[1], 'en')]; return dict[k][L]; };
  const get = (k) => { if (!T[k]) throw new Error('missing copy: ' + k); return T[k]; };
  // t = element with switchable text, a = switchable attributes, x = text only
  const t = (tag, k, attrs = '', pair) => `<${tag}${attrs ? ' ' + attrs : ''} data-i="${k}">${add(k, pair || get(k))}</${tag.split(' ')[0]}>`;
  const a = (map) => Object.entries(map).map(([n, k]) => { at[k] = get(k).map(plain); return ` ${n}="${esc(at[k][L])}"`; }).join('') + ` data-a="${Object.entries(map).map(([n, k]) => n + ':' + k).join(';')}"`;
  const img = (src, w, h, extra = '') => `<img src="${up}assets/${src}" width="${w}" height="${h}" loading="lazy" decoding="async"${extra}>`;
  const icon = (n, size = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path fill="currentColor" d="${ICON[n]}"/></svg>`;
  const ui = {
    play: '<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M7 4.2c0-1 1.1-1.6 2-1.1l11.3 6.8c.8.5.8 1.7 0 2.2L9 18.9c-.9.5-2-.1-2-1.1z" transform="translate(0 1)"/></svg>',
    go: '<svg class="ic go" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M5 12h13M12.5 6l6 6-6 6"/></svg>',
    out: '<svg class="ic out" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M8 5h11v11M18 6 6 18"/></svg>',
    down: '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="m5 9 7 7 7-7"/></svg>',
    x: '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="m5 5 14 14M19 5 5 19"/></svg>',
    theme: '<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18z"/></svg>',
    menu: '<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M4 7h16M4 12h11M4 17h16"/></svg>',
    replay: '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4 9.2M4 4.5v4.7h4.7"/></svg>',
    pause: '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M6 4h4.4v16H6zM13.6 4H18v16h-4.4z"/></svg>',
    sound: '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 9.2h4L12.4 5v14L7 14.8H3z"/><path class="wave" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M16 8.6a5 5 0 0 1 0 6.8M18.8 6a8.8 8.8 0 0 1 0 12"/></svg>',
  };
  const wa = (n, k) => `https://wa.me/${n}?text=${encodeURIComponent(get(k)[L])}`;
  const chat = (n, k = 'wa.hi') => `href="${wa(n, k)}" data-wa="${n}"${k === 'wa.hi' ? '' : ` data-say="${k}"`} target="_blank" rel="noopener noreferrer"`;
  const ext = 'target="_blank" rel="noopener noreferrer"';
  const still = (g) => `<button type="button" class="lnk hush" data-hush="${g}" aria-pressed="false">${ui.pause}${ui.play}${t('span', 'ui.hush')}</button>`;
  // the ruler strip that opens the rest of a section; what it opens carries class "x"
  const more = (k) => `<button type="button" class="more" aria-expanded="false">${t('span', k, 'class="m-o"')}${t('span', 'more.less', 'class="m-c"')}${ui.down}</button>`;
  const max = Math.max(...REELS.map((r) => r[3]));
  const nf = (n) => n.toLocaleString('en-US');

  // ── client card with a silent preview; the button opens the full film
  const client = (i, id) => `
        <li class="cl-card">
          <button class="photo" type="button" data-play="${id}"${a({ 'aria-label': 'cl.play' })}>
            <video muted loop playsinline preload="none" data-poster="${up}assets/img/${id}.webp" data-src="${up}assets/video/${id}-loop.mp4" width="432" height="768" tabindex="-1" aria-hidden="true"></video>
            <span class="photo-play">${ui.play}</span>
          </button>
          ${t('h3', `cl.${i}.n`)}
          ${t('p', `cl.${i}.f`, 'class="cl-f"')}
          ${t('p', `cl.${i}.p`, 'class="cl-p"')}
        </li>`;

  const service = (i, href, fig) => `
        <li class="svc-row${i === 1 ? ' on open' : ''}">
          <h3><button type="button" class="svc-b" aria-expanded="${i === 1}"><span class="svc-t">${t('span', `svc.${i}.h`)}</span>${ui.down}</button></h3>
          <div class="svc-pan">
            ${t('p', `svc.${i}.p`, 'class="svc-p"')}
            <p class="svc-n">${t('b', `svc.${i}.n`)}${t('span', `svc.${i}.k`)}</p>
            <a class="svc-proof" href="${href}"><span class="svc-fig svc-fig-${i}">${fig}</span><span class="svc-go">${t('span', `svc.${i}.go`)}${ui.go}</span></a>
          </div>
        </li>`;

  const bars = (cls) => `<span class="${cls}" aria-hidden="true">${REELS.map((r) => `<i class="${r[4] ? 'k' : ''}" style="--v:${(r[3] / max).toFixed(3)}"></i>`).join('')}</span>`;

  const shot = (i, from, to, words) => `
            <li style="--d:${to - from}"><button type="button" class="shot" data-from="${from}" data-to="${to}"${from ? '' : ' aria-current="true"'}>
              <span class="vh" dir="ltr">${from.toFixed(1)}–${to.toFixed(1)} s</span>
              ${t('span', `fm.${i}.t`, 'class="shot-d"')}
              <q class="shot-q" lang="en" dir="ltr">${words}</q>
            </button></li>`;

  const cert = (i, link, pic, key) => `
          <li class="cert${i > 4 ? ' x' : i > 2 ? ' xs' : ''}">
            ${t('p', `pa.${i}.d`, 'class="cert-d"')}
            <div>
              ${t('h3', `pa.${i}.h`)}
              ${t('p', `pa.${i}.o`, 'class="cert-o"')}
              ${t('p', `pa.${i}.p`, 'class="cert-p"')}
              ${link ? `<a class="lnk" href="${link}" ${ext}>${t('span', key || 'pa.verify')}${ui.out}</a>` : ''}
            </div>${pic ? `
            <button type="button" class="cert-pic" data-zoom="cert-${pic}-full"${a({ 'aria-label': 'ui.zoom' })}><img src="${up}assets/certs/cert-${pic}.webp" width="720" height="556" loading="lazy" decoding="async" alt=""></button>` : ''}
          </li>`;

  const chip = (group, i, on) => `<label class="chip"><input type="radio" name="${group}" value="${i}"${on ? ' checked' : ''}>${t('span', `co.${group}${i}`)}</label>`;

  const body = `
<a class="skip" href="#main" data-i="a.skip">${add('a.skip', get('a.skip'))}</a>
<header class="top">
  <div class="wrap top-in">
    <a class="top-logo" href="#top"${a({ 'aria-label': 'a.logo' })}><img src="${up}assets/img/logo-160.webp" width="68" height="68" alt=""></a>
    <nav class="top-nav" id="menu"${a({ 'aria-label': 'a.nav' })}>
      <a href="#services" data-i="nav.services">${add('nav.services', get('nav.services'))}</a>
      <a href="#clients" data-i="nav.clients">${add('nav.clients', get('nav.clients'))}</a>
      <a href="#film" data-i="nav.film">${add('nav.film', get('nav.film'))}</a>
      <a href="#projects" data-i="nav.projects">${add('nav.projects', get('nav.projects'))}</a>
      <a href="#qiyas" data-i="nav.qiyas">${add('nav.qiyas', get('nav.qiyas'))}</a>
      <a href="#path" data-i="nav.path">${add('nav.path', get('nav.path'))}</a>
    </nav>
    <div class="top-tools">
      <a class="tool" id="lang" href="${L ? '../' : 'en/'}" hreflang="${L ? 'ar' : 'en'}"${a({ 'aria-label': 'a.lang' })}>${t('span', 'ui.lang')}</a>
      <button class="tool" id="theme" type="button"${a({ 'aria-label': 'a.theme' })}>${ui.theme}</button>
      <a class="btn top-wa" ${chat(LINKS.wa972)}>${icon('whatsapp')}${t('span', 'nav.contact')}</a>
      <button class="tool tool-menu" id="burger" type="button" aria-expanded="false" aria-controls="menu"${a({ 'aria-label': 'a.menu' })}>${ui.menu}</button>
    </div>
  </div>
  <div class="top-rule" aria-hidden="true"></div>
</header>

<main id="main">
<section class="hero" id="top">
  <div class="hero-text">
    <h1><span class="vh" data-i="hero.name">${add('hero.name', get('hero.name'))}</span><span class="nm nm-ar">${NAME.ar1}</span><span class="nm nm-en">${NAME.en2}</span></h1>
    ${t('p', 'hero.line', 'class="hero-line"')}
    ${t('p', 'hero.sub', 'class="hero-sub"')}
    <p class="hero-cta">
      <a class="btn btn-lg" ${chat(LINKS.wa972)}>${icon('whatsapp', 24)}${t('span', 'hero.cta')}</a>
      <a class="lnk" href="#clients">${t('span', 'hero.see')}${ui.go}</a>
    </p>
  </div>
  <div class="hero-man">
    <img src="${up}assets/img/me-paper-1360.webp" srcset="${up}assets/img/me-paper-820.webp 407w, ${up}assets/img/me-paper-1360.webp 696w" sizes="(max-width: 860px) 290px, 440px" width="696" height="1401" fetchpriority="high"${a({ alt: 'hero.alt' })}>
  </div>
  <div class="scale" role="img"${a({ 'aria-label': 'hero.scale' })}>
    <div class="wrap"><div class="scale-in">
      <div class="scale-ticks">${Array.from({ length: 41 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>
      <div class="scale-n"><b>0</b><b>1</b><b>2</b><b>3</b><b>4</b></div>
      <i class="scale-dot"></i>
      ${t('span', 'hero.gpa', 'class="note scale-note"')}
    </div></div>
  </div>
</section>

<section class="about" id="about">
  <div class="wrap about-in">
    ${t('p', 'about.p', 'class="about-p"')}
    <dl class="facts">
      ${[1, 2, 3, 4, 5].map((i) => `<div>${t('dt', 'about.k' + i)}${t('dd', 'about.v' + i)}</div>`).join('\n      ')}
    </dl>
    ${t('p', 'about.note', 'class="note about-note"')}
  </div>
</section>

<section class="svc" id="services">
  <div class="wrap">
    ${t('h2', 'svc.h')}
    <ul class="svc-list">${service(1, '#projects', img('img/bi-superstore-1.webp', 1200, 675, ' alt=""'))}${service(2, '#agents', `<span class="mini"><span class="mini-u">${t('span', 'ag.u2')}</span><span class="mini-b">${t('span', 'ag.b2')}</span><span class="mini-u mini-w">${t('span', 'ag.u3')}</span><span class="mini-b mini-w">${t('span', 'ag.b3')}</span></span>`)}${service(3, '#montage', img('img/before-after-2.webp', 1440, 1280, ' alt=""'))}${service(4, '#film', img('img/film-watermelon.webp', 640, 1138, ' alt=""') + img('img/film-eight-beats.webp', 540, 960, ' alt=""') + img('img/famoso-burst.webp', 480, 854, ' alt=""'))}${service(5, '#qiyas', bars('spark'))}
    </ul>
  </div>
</section>

<section class="cl" id="clients">
  <div class="wrap fold">
    <div class="cl-head">${t('h2', 'cl.h')}${t('p', 'cl.p', 'class="lead"')}</div>
    <ul class="cl-row cl-main">${client(0, 'emy-laser')}${client(1, 'affinity')}${client(2, 'triple-noon')}${client(3, 'tersus')}
        <li class="cl-card cl-you">
          <a class="empty" ${chat(LINKS.wa972)}>
            ${t('strong', 'cl.4.h')}
            ${t('span', 'cl.4.p')}
            <em>${t('span', 'cl.4.go')}${ui.go}</em>
          </a>
        </li>
    </ul>
    <div class="cl-more x">
      <div class="cl-note">${t('h3', 'cl.m.h')}${t('p', 'cl.m.p')}</div>
      <ul class="cl-row">${client(5, 'emy-offer')}${client(6, 'emy-consultation')}${client(7, 'emy-packages')}
      </ul>
    </div>
    <div class="cl-more cl-five x">
      <div class="cl-note">${t('h3', 'cl.t.h')}${t('p', 'cl.t.p')}</div>
      <ul class="cl-row">${client(8, 'tersus-egypt')}${client(9, 'tersus-thief')}${client(10, 'tersus-winter')}${client(11, 'tersus-pool')}${client(12, 'tersus-search')}
      </ul>
    </div>
    ${more('more.cl')}
    ${still('clients')}
  </div>
</section>

<section class="ed" id="montage">
  <div class="wrap ed-in fold-s">
    <div class="ba" id="ba">
      <div class="ba-card">
        <div class="ba-view">
          <img src="${up}assets/img/before-after-2.webp" width="1440" height="1280" alt="" loading="lazy" decoding="async">
          <video muted loop playsinline preload="none" data-src="${up}assets/video/before-after-2.mp4" data-small="${up}assets/video/before-after-2-s.mp4" tabindex="-1" aria-hidden="true"></video>
          <canvas width="720" height="1280" aria-hidden="true"></canvas>
        </div>
        <div class="ba-scale" aria-hidden="true">${Array.from({ length: 41 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>
        <svg class="ba-th" aria-hidden="true" focusable="false">
          <path class="th-l th-s"/><path class="th-l th-b"/><path class="th-l th-f"/><path class="th-l th-t"/>
          <g class="th-pin"><circle r="7"/><circle r="2.6"/></g>
          <path class="th-end" d="M-8 0H8L0 12z"/>
          <g class="th-tag"><g><rect class="th-d" x="-34" y="-13" width="74" height="36" rx="9"/><rect x="-37" y="-18" width="74" height="36" rx="8"/><path class="th-n" d="M-22-6l-6 6 6 6M22-6l6 6-6 6"/><path class="th-k" d="M-28 18v-5M-21 18v-3.5M-14 18v-3.5M14 18v-3.5M21 18v-3.5M28 18v-5"/><path class="th-h" d="M0-10.5h.01M0 8.5h.01"/><path class="th-x th-xb" d="M0-10.5V8.5"/><path class="th-x th-xf" d="M0-10.5V8.5"/><path class="th-x th-xt" d="M0-10V8.5"/></g></g>
        </svg>
        <input class="ba-range" type="range" min="0" max="100" step="1" value="50"${a({ 'aria-label': 'ed.slider' })}>
      </div>
      ${t('span', 'ed.before', 'class="ba-tag ba-a"')}
      ${t('span', 'ed.after', 'class="ba-tag ba-b"')}
      ${t('span', 'ed.drag', 'class="note ba-note" aria-hidden="true"')}
      <div class="ba-ctl"><button type="button" class="lnk ba-snd" id="ba-sound" aria-pressed="false">${ui.sound}${t('span', 'ed.snd')}</button>${still('montage')}</div>
    </div>
    <div class="ed-text">
      ${t('h2', 'ed.h')}
      ${t('p', 'ed.p', 'class="lead"')}
      ${t('h3', 'ed.m.h', 'class="ed-mh x"')}
      <dl class="meas x">
        ${[1, 2, 3, 4].map((i) => `<div>${t('dd', `ed.m.${i}v`)}${t('dt', `ed.m.${i}k`)}</div>`).join('\n        ')}
      </dl>
      <button class="reel x" type="button" data-play="reel-overfitting">
        <span class="reel-pic">${img('img/reel-overfitting.webp', 540, 960, ' alt=""')}<span class="photo-play">${ui.play}</span></span>
        <span class="reel-t">${t('strong', 'ed.reel.h')}${t('span', 'ed.reel.p')}</span>
      </button>
      ${more('more.ed')}
    </div>
  </div>
</section>

<section class="mw fold-s" id="medwrite">
  <div class="wrap mw-in">
    <div class="mw-text">
      ${t('h2', 'mw.h')}
      ${t('p', 'mw.p', 'class="lead"')}
      ${t('h3', 'mw.l.h', 'class="x"')}
      <ul class="mw-l x">${[1, 2, 3].map((i) => t('li', 'mw.l.' + i)).join('')}</ul>
    </div>
    <figure class="mw-fig">
      ${t('figcaption', 'mw.c.h')}
      <div class="hb" style="--v:1"><span class="hb-k">${t('span', 'mw.c.a')}</span><span class="hb-t"><i></i></span><b><span>583</span> ${t('small', 'mw.c.s')}</b></div>
      <div class="hb hb-win" style="--v:.271"><span class="hb-k">${t('span', 'mw.c.b')}</span><span class="hb-t"><i></i></span><b><span>158</span> ${t('small', 'mw.c.s')}</b></div>
      ${t('p', 'mw.c.n', 'class="note mw-note"')}
      ${t('p', 'mw.c.d', 'class="fine"')}
    </figure>
  </div>
  <div class="wrap mw-llm x">
    ${t('h3', 'mw.g.h')}
    <ol>${[1, 2, 3, 4].map((i) => `<li>${t('span', 'mw.g.' + i)}</li>`).join('')}</ol>
  </div>
  <div class="wrap">${more('more.mw')}</div>
</section>

<section class="fm" id="film">
  <div class="wrap fold">
    <div class="fm-in">
      <div class="fm-text">
        ${t('h2', 'fm.h')}
        ${t('p', 'fm.p', 'class="lead"')}
        <div class="reel-rule" style="--b:2">
          <div class="rr" aria-hidden="true">${Array.from({ length: 41 }, (_, i) => `<i style="--k:${i / 4}">${i % 4 ? '' : `<b>${i / 4}</b>`}</i>`).join('')}<span class="rr-band"></span></div>
          <ol class="shots">${shot(1, 0, 2, 'Macro on the watermelon slice charm, seeds glinting')}${shot(2, 2, 3.5, 'Match cut on the red flesh, dissolve to the cut melon')}${shot(3, 3.5, 8, 'Knife slices, juice droplet in slow motion, child hands reach')}${shot(4, 8, 10, 'Seeds scatter across sunlit ground like a starry sky')}
          </ol>
        </div>
        ${t('p', 'fm.swipe', 'class="fine fm-swipe"')}
        <dl class="cam">
          <div>${t('dt', 'fm.cam')}<dd lang="en" dir="ltr">50mm, slow handheld drift</dd></div>
          <div>${t('dt', 'fm.light')}<dd lang="en" dir="ltr">hard midday sun, warm 5200K</dd></div>
          <div>${t('dt', 'fm.avoid')}<dd lang="en" dir="ltr">melting deforming fruit, text</dd></div>
        </dl>
      </div>
      <figure class="fm-film">
        <div class="fm-frame">
          <video id="film-v" muted loop playsinline preload="none" data-poster="${up}assets/img/film-watermelon.webp" data-src="${up}assets/video/film-watermelon.mp4" width="720" height="1280"${a({ 'aria-label': 'fm.alt' })}></video>
        </div>
        <div class="fm-ctl">
          <button type="button" class="tool" id="film-play"${a({ 'aria-label': 'fm.play' })}>${ui.play}${ui.pause}</button>
          <button type="button" class="tool" id="film-sound"${a({ 'aria-label': 'fm.sound' })} aria-pressed="false">${ui.sound}</button>
        </div>
        <figcaption class="fm-now" aria-hidden="true"><b id="film-t">0.0</b>${t('span', 'fm.sec')}<em>${t('span', 'fm.shot')} <bdi dir="ltr" id="film-n">1/4</bdi></em></figcaption>
      </figure>
    </div>

    <div class="fm-more x">
      <button class="fm-eight" type="button" data-play="film-eight-beats">
        <span class="reel-pic">${img('img/film-eight-beats.webp', 540, 960, ' alt=""')}<span class="photo-play">${ui.play}</span></span>
        <span class="reel-t">${t('strong', 'fm.8.h')}${t('span', 'fm.8.p')}</span>
      </button>
      <div class="fm-kit">
        ${t('h3', 'fm.tools')}
        <dl>
          <div><dt lang="en" dir="ltr">Nano Banana 3</dt>${t('dd', 'fm.t1')}</div>
          <div><dt lang="en" dir="ltr">Seedance 2.5</dt>${t('dd', 'fm.t2')}</div>
          <div><dt lang="en" dir="ltr">Omni 1.2</dt>${t('dd', 'fm.t3')}</div>
        </dl>
      </div>
    </div>

    <div class="fam x">
      <div class="fam-t">${t('h3', 'fm.f.h')}${t('p', 'fm.f.p')}${still('film')}</div>
      <video class="fam-w" muted loop playsinline preload="none" data-poster="${up}assets/img/famoso-fry.webp" data-src="${up}assets/video/famoso-fry.mp4" width="1200" height="498" aria-hidden="true" tabindex="-1"></video>
      <video class="fam-a" muted loop playsinline preload="none" data-poster="${up}assets/img/famoso-burst.webp" data-src="${up}assets/video/famoso-burst.mp4" width="480" height="854" aria-hidden="true" tabindex="-1"></video>
      <video class="fam-b" muted loop playsinline preload="none" data-poster="${up}assets/img/famoso-steam.webp" data-src="${up}assets/video/famoso-steam.mp4" width="480" height="854" aria-hidden="true" tabindex="-1"></video>
    </div>
    ${more('more.fm')}
  </div>
</section>

<section class="ag" id="agents">
  <div class="wrap ag-in">
    <div class="ag-text">
      ${t('h2', 'ag.h')}
      ${t('p', 'ag.p', 'class="lead"')}
      ${t('p', 'ag.else', 'class="ag-else"')}
      <a class="lnk" href="${LINKS.github}/clinic-dm-agent" ${ext}>${t('span', 'ag.code')}${ui.out}</a>
    </div>
    <div class="chat" id="chat">
      <p class="chat-h">${t('span', 'ag.demo')}<button type="button" class="lnk" id="replay">${ui.replay}${t('span', 'ag.replay')}</button></p>
      <ol>
        ${[1, 2, 3].map((i) => `<li class="u">${t('span', 'ag.u' + i)}</li>
        <li class="b">${t('span', 'ag.b' + i)}<aside><code dir="ltr">${['clinic_knowledge_search', 'get_doctor_availability', 'book_appointment'][i - 1]}</code>${t('span', 'ag.n' + i)}</aside></li>`).join('\n        ')}
      </ol>
    </div>
  </div>
  <div class="wrap"><a class="li nb" id="nabih" href="${LINKS.nabih}" ${ext}>${icon('instagram', 40)}<span>${t('strong', 'ag.nb.h')}${t('span', 'ag.nb.p')}</span><span class="btn">${icon('instagram', 20)}${t('span', 'ag.nb.go')}</span></a></div>
</section>

<section class="pr" id="projects">
  <div class="wrap">
    ${t('h2', 'pr.h')}

    <div class="pr-row">
    <article class="p1">
      <div class="p1-pic"><button type="button" class="shotp" data-zoom="pneudx-1-full"${a({ 'aria-label': 'ui.zoom' })}>${img('img/pneudx-1.webp', 1300, 722, a({ alt: 'pr.1.alt' }))}</button><span class="shotp shotp-2">${img('img/pneudx-2.webp', 760, 541, ' alt=""')}</span></div>
      <div class="p1-text">
        ${t('h3', 'pr.1.h')}
        ${t('p', 'pr.1.s', 'class="sub"')}
        ${t('p', 'pr.1.p')}
        <dl class="nums">
          <div>${t('dt', 'pr.1.a')}<dd>35,076</dd></div>
          <div>${t('dt', 'pr.1.b')}<dd>8</dd></div>
        </dl>
        ${build.pneudx ? `<a class="lnk" href="${LINKS.github}/pneudx" ${ext}>${t('span', 'pr.case')}${ui.out}</a>` : ''}
      </div>
    </article>

    <article class="p2">
      <div class="p2-text">
        ${t('h3', 'pr.2.h')}
        ${t('p', 'pr.2.s', 'class="sub"')}
        ${t('p', 'pr.2.p')}
        <ul class="finds" id="finds">${(build.finds || []).map((f, i) => t('li', 'pr.2.f' + i, '', f)).join('')}</ul>
        <a class="lnk" href="${LINKS.github}/superstore-dashboard" ${ext}>${t('span', 'pr.case')}${ui.out}</a>
      </div>
      <div class="p2-pic">
        <button type="button" class="shotp" data-zoom="bi-superstore-1-full"${a({ 'aria-label': 'ui.zoom' })}>${img('img/bi-superstore-1.webp', 1200, 675, a({ alt: 'pr.2.alt' }))}</button>
        ${[2, 3, 4].map((i) => `<button type="button" class="shotp" data-zoom="bi-superstore-${i}-full"${a({ 'aria-label': 'ui.zoom' })}>${img(`img/bi-superstore-${i}.webp`, 560, 315, ' alt=""')}</button>`).join('')}
      </div>
    </article>

    <article class="p3" id="shakkil">
      <div class="p3-text">
        ${t('h3', 'pr.3.h')}
        ${t('p', 'pr.3.s', 'class="sub"')}
        ${t('p', 'pr.3.p')}
        <a class="lnk" href="${LINKS.github}/shakkil-net" ${ext}>${t('span', 'pr.code')}${ui.out}</a>
      </div>
      <div class="pad">
        <p class="pad-out" id="sk-out" lang="ar" dir="rtl" aria-live="polite">${build.skFirst}</p>
        <form class="pad-in" id="sk-form">
          <label class="vh" for="sk-in" data-i="pr.3.in">${add('pr.3.in', get('pr.3.in'))}</label>
          <input id="sk-in" name="t" type="text" lang="ar" dir="rtl" maxlength="140" autocomplete="off" spellcheck="false"${a({ placeholder: 'pr.3.in' })}>
          <button class="btn" type="submit">${t('span', 'pr.3.go')}</button>
        </form>
        <p class="pad-ex" id="sk-ex">${build.skExamples.map((s) => `<button type="button" class="chip-b" lang="ar" dir="rtl">${esc(s)}</button>`).join('')}</p>
        <p class="fine" id="sk-state" role="status"></p>
        ${t('span', 'pr.3.note', 'class="note pad-note" aria-hidden="true"')}
      </div>
    </article>
    </div>

    <div class="fold">
    ${t('h3', 'pr.more', 'class="shelf-h"')}
    <ul class="shelf">
      ${SHELF.map((s, i) => `<li${i > 1 ? ' class="x"' : ''}><a href="${s.l}" ${ext}><strong lang="en" dir="ltr">${esc(s.n)}</strong>${t('span', 'sh.' + i, 'class="shelf-l"', s.a)}<small lang="en" dir="ltr">${esc(s.t)}</small>${ui.out}</a></li>`).join('\n      ')}
    </ul>
    ${more('more.sh')}
    </div>
    <a class="lnk shelf-all" href="${LINKS.github}?tab=repositories" ${ext}>${t('span', 'pr.all')}${ui.out}</a>
  </div>
</section>

<section class="qi" id="qiyas">
  <div class="wrap">
    <div class="qi-in">
      <a class="qi-logo" href="${LINKS.instagram}" ${ext}><img src="${up}assets/img/logo-880.webp" width="880" height="880" loading="lazy" decoding="async"${a({ alt: 'qi.logo' })}></a>
      <div class="qi-text">
        ${t('h2', 'qi.h')}
        ${t('p', 'qi.p', 'class="lead"')}
        <ul class="soc">
          <li><a href="${LINKS.instagram}" ${ext}>${icon('instagram', 28)}<strong lang="en" dir="ltr">qiyas.ai</strong>${t('span', 'qi.ig')}</a></li>
          <li><a href="${LINKS.tiktok}" ${ext}>${icon('tiktok', 28)}<strong lang="en" dir="ltr">qiyas_ai</strong>${t('span', 'qi.tt')}</a></li>
          <li><a href="${LINKS.youtube}" ${ext}>${icon('youtube', 28)}<strong lang="en" dir="ltr">qiyas_ai</strong>${t('span', 'qi.yt')}</a></li>
        </ul>
        ${t('p', 'qi.date', 'class="fine"')}
      </div>
    </div>

    <div class="fold">
    <figure class="views x">
      <figcaption>${t('strong', 'qi.c.h')}<span class="key">${t('span', 'qi.c.k', 'class="key-k"')}${t('span', 'qi.c.o', 'class="key-o"')}</span></figcaption>
      <ol class="views-b">
        ${REELS.map((r, i) => `<li class="${r[4] ? 'k' : ''}" style="--v:${(r[3] / max).toFixed(3)}" tabindex="0"><span class="tip">${t('b', 'r.' + i, '', [r[1], r[2]])}<span dir="ltr">${nf(r[3])}</span></span><i></i>${r[4] ? `<em dir="ltr">${nf(r[3])}</em>` : ''}</li>`).join('\n        ')}
      </ol>
      <details class="views-t">
        <summary data-i="qi.c.t">${add('qi.c.t', get('qi.c.t'))}</summary>
        <table><thead><tr>${t('th scope="col"', 'qi.c.t1')}${t('th scope="col"', 'qi.c.t2')}${t('th scope="col"', 'qi.c.t3')}</tr></thead>
        <tbody>${REELS.map((r, i) => `<tr><td data-i="r.${i}">${dict['r.' + i][L]}</td><td dir="ltr">${r[0]}</td><td dir="ltr">${nf(r[3])}</td></tr>`).join('')}</tbody></table>
      </details>
    </figure>
    ${more('more.vi')}
    </div>

    <div class="covers">
      ${t('h3', 'qi.r.h')}
      <ul>
        ${COVERS.map(([n, i, code]) => `<li><a href="${LINKS.instagram}reel/${code}/" ${ext}><span class="cover">${img(`img/cover-${n}.webp`, 600, 900, ' alt=""')}</span>${t('strong', 'r.' + i, '', [REELS[i][1], REELS[i][2]])}<b dir="ltr">${nf(REELS[i][3])}</b></a></li>`).join('\n        ')}
      </ul>
    </div>

    <div class="cd fold-s" id="claude">
      <div class="cd-head">${t('h2', 'cd.h')}${t('p', 'cd.p', 'class="lead"')}</div>
      <ol class="cd-l">
        ${[1, 2, 3].map((i) => `<li${i > 1 ? ' class="x"' : ''}>${t('b', `cd.${i}.n`)}<div>${t('p', `cd.${i}.r`)}<p class="cd-do">${t('span', 'cd.do', 'class="cd-k"')}${t('span', `cd.${i}.d`)}</p></div></li>`).join('\n        ')}
      </ol>
      ${more('more.cd')}
      ${t('p', 'cd.you', 'class="cd-you"')}
    </div>
  </div>
</section>

<section class="pa" id="path">
  <div class="wrap pa-in">
    <div class="pa-side">
      ${t('h2', 'pa.h')}
      <figure class="dip">
        <img class="only-ar" src="${up}assets/certs/degree-line-ar.webp" width="1130" height="452" loading="lazy" decoding="async"${a({ alt: 'pa.dip' })}>
        <img class="only-en" src="${up}assets/certs/degree-line.webp" width="1000" height="413" loading="lazy" decoding="async"${a({ alt: 'pa.dip' })}>
        <figcaption class="dip-c">${t('span', 'about.v2')}</figcaption>
      </figure>
      <p class="pa-cv"><a class="btn" href="${up}assets/cv/Qais-Qasem-CV.pdf" download>${t('span', 'pa.cv')}</a></p>
    </div>
    <div class="fold">
    <ol class="certs">${cert(1)}${cert(2, 'https://coursera.org/verify/specialization/8AN3R9NYMM0E', 'ml')}${cert(3, 'https://www.credly.com/badges/c59d806b-3f1a-46f6-b16f-abca6171dad2/public_url')}${cert(4, 'https://coursera.org/verify/specialization/3FBJPYH8HW3Z', 'dl')}${cert(5)}${cert(6, `${LINKS.github}/Qais-Qasem/tree/main/certificates`, 'msli', 'pa.file')}${cert(7, 'https://www.citiprogram.org/verify/?w8c160511-7a4d-461f-885a-12ef81981fd5-75726994', 'citi')}${cert(8, 'https://coursera.org/verify/T8ZENR3IEXJY', 'google')}
    </ol>
    ${more('more.pa')}
    </div>
  </div>
  <div class="wrap"><a class="li" href="${LINKS.linkedin}" ${ext}>${icon('linkedin', 40)}<span>${t('strong', 'pa.li.h')}${t('span', 'pa.li.p')}</span><span class="btn">${icon('linkedin', 20)}${t('span', 'pa.li.go')}</span></a></div>
</section>

<section class="co" id="contact">
  <div class="wrap co-in">
    <div class="co-text">
      ${t('h2', 'co.h')}
      ${t('p', 'co.p', 'class="lead"')}
      <ul class="co-l">
        <li><a ${chat(LINKS.wa972)}>${t('span', 'co.ps')}<b dir="ltr">+972 56 813 4663</b></a></li>
        <li><a ${chat(LINKS.wa962)}>${t('span', 'co.jo')}<b dir="ltr">+962 7 8240 8339</b></a></li>
        <li><a href="mailto:${LINKS.email}">${t('span', 'co.mail')}<b dir="ltr">${LINKS.email}</b></a></li>
      </ul>
      ${t('p', 'co.both', 'class="note co-note"')}
      <p class="co-soc">
        <a href="${LINKS.linkedin}" ${ext} aria-label="LinkedIn">${icon('linkedin', 26)}</a>
        <a href="${LINKS.github}" ${ext} aria-label="GitHub">${icon('github', 26)}</a>
        <a href="${LINKS.instagram}" ${ext} aria-label="Instagram">${icon('instagram', 26)}</a>
        <a href="${LINKS.tiktok}" ${ext} aria-label="TikTok">${icon('tiktok', 26)}</a>
        <a href="${LINKS.youtube}" ${ext} aria-label="YouTube">${icon('youtube', 26)}</a>
      </p>
    </div>
    <form class="note-pad" id="msg">
      <fieldset><legend data-i="co.f">${add('co.f', get('co.f'))}</legend>${[1, 2, 3, 4, 5, 6].map((i) => chip('f', i, i === 1)).join('')}</fieldset>
      <fieldset><legend data-i="co.s">${add('co.s', get('co.s'))}</legend>${[1, 2, 3, 4, 5].map((i) => chip('s', i, i === 2)).join('')}</fieldset>
      <p class="msg-l">${t('span', 'co.msgL')}</p>
      <p class="msg-p" id="msg-out" aria-live="polite"></p>
      <a class="btn btn-lg" id="msg-go" ${chat(LINKS.wa972)}>${icon('whatsapp', 24)}${t('span', 'co.send')}</a>
    </form>
  </div>
</section>
</main>

<footer class="fo">
  <div class="wrap">
    ${t('h2', 'fo.h')}
    <form class="lk" id="lk" autocomplete="off" novalidate>
      <div>
        ${t('p', 'lk.p', 'class="lead"')}
        <a class="lnk" ${chat(LINKS.wa972, 'lk.wa')}>${icon('whatsapp')}${t('span', 'lk.ask')}</a>
      </div>
      <div>
        ${t('label', 'lk.l', 'for="lk-in"')}
        <div class="lk-row">
          <span class="lk-box" dir="ltr"><input id="lk-in" type="text" lang="en" dir="ltr" maxlength="40" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="lk-s"><span class="lk-r" aria-hidden="true">${'<i></i>'.repeat(12)}</span></span>
          <button class="btn" type="submit">${t('span', 'lk.go')}</button>
        </div>
        <p class="lk-s" id="lk-s" role="status"></p>
      </div>
    </form>
    <div class="lk-out" id="lk-out" tabindex="-1" hidden></div>
    <p class="fo-b"><span>${t('b', 'fo.c')} ${t('span', 'fo.fonts')}</span><a class="lnk" href="${up}LICENSE.txt">${t('span', 'fo.lic')}</a><button class="lnk" type="button" id="calm">${t('span', 'ui.still', 'class="c-stop"')}${t('span', 'ui.move', 'class="c-move"')}</button><a class="lnk" href="#top">${t('span', 'fo.top')}</a></p>
  </div>
</footer>

<dialog class="player" id="player"${a({ 'aria-label': 'a.player' })}>
  <button class="tool" type="button" id="player-x"${a({ 'aria-label': 'a.close' })}>${ui.x}</button>
  <video controls playsinline preload="none"></video>
  <img alt="" hidden>
</dialog>
<dialog class="wa-box" id="wa" aria-labelledby="wa-h">
  <button class="tool" type="button" id="wa-x"${a({ 'aria-label': 'a.close' })}>${ui.x}</button>
  ${t('h2', 'wa.h', 'id="wa-h"')}
  ${t('p', 'wa.p')}
  <p class="wa-n"><bdi dir="ltr" id="wa-n"></bdi></p>
  <p class="wa-t" id="wa-t"></p>
  <div class="wa-go">
    <a class="btn w-pc" id="wa-web" href="https://web.whatsapp.com/" ${ext}>${icon('whatsapp')}${t('span', 'wa.web')}</a>
    <a class="btn w-an" id="wa-again" href="https://api.whatsapp.com/">${icon('whatsapp')}${t('span', 'wa.again')}</a>
    <button class="lnk" type="button" id="wa-copy"><span>${esc(get('wa.copy')[L])}</span></button>
    <button class="lnk" type="button" id="wa-copy-t"><span>${esc(get('wa.copyT')[L])}</span></button>
    <a class="lnk w-pc" id="wa-app" href="https://web.whatsapp.com/">${t('span', 'wa.app')}</a>
    <a class="lnk w-an" id="wa-page" href="https://api.whatsapp.com/">${t('span', 'wa.page')}</a>
  </div>
</dialog>
<div class="wiper" aria-hidden="true"></div>`;

  for (const k of ['meta.title', 'meta.desc', 'co.msg', 'pr.3.load', 'pr.3.fail', 'wa.copy', 'wa.copyT', 'wa.copied', 'wa.hi', 'lk.wa', 'lk.wait', 'lk.no']) at[k] = get(k).map(plain);
  const data = JSON.stringify({ t: dict, a: at, wa: LINKS.wa972, up }).replace(/</g, '\\u003c');
  const site = build.site, here = L ? site + 'en/' : site;
  const boot = `(function(d,l){var q=l.search.match(/[?&]lang=(ar|en)/),h=d.documentElement;if(q&&q[1]!==h.lang&&/^http/.test(l.protocol)){l.replace((h.lang==='ar'?'en/':'../')+l.hash);return}var t;try{t=localStorage.getItem('theme')}catch(e){}if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';h.dataset.theme=t;h.classList.add('js');if(innerHeight>300)h.style.setProperty('--sh',innerHeight/100+'px');try{if(localStorage.getItem('motion')==='off')h.classList.add('calm','settled')}catch(e){}setTimeout(function(){h.classList.add('settled')},4000)})(document,location)`;
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Person', name: 'Qais Qasem', alternateName: 'قيس قاسم', url: site, image: site + 'assets/img/og.jpg',
    jobTitle: 'Data Scientist', email: 'mailto:' + LINKS.email, alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Petra', address: 'Amman, Jordan' },
    areaServed: ['Palestine', 'Jordan', 'Gulf countries'],
    sameAs: [LINKS.github, LINKS.linkedin, LINKS.instagram, LINKS.tiktok, LINKS.youtube],
  });
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="light">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${build.csp(boot, ld)}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(at['meta.title'][L])}</title>
<meta name="description" content="${esc(at['meta.desc'][L])}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${here}">
<link rel="alternate" hreflang="ar" href="${site}">
<link rel="alternate" hreflang="en" href="${site}en/">
<link rel="alternate" hreflang="x-default" href="${site}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(at['meta.title'][L])}">
<meta property="og:description" content="${esc(at['meta.desc'][L])}">
<meta property="og:url" content="${here}">
<meta property="og:image" content="${site}assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${L ? 'en_US' : 'ar_PS'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F2CF55" id="tc">
<link rel="icon" href="${up}assets/img/icon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="${up}assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="${up}assets/img/apple-touch-icon.png">
<link rel="preload" href="${up}assets/fonts/rubik-${L ? 'la' : 'ar'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}assets/fonts/rubik-${L ? 'ar' : 'la'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}assets/fonts/playpen-num.woff2" as="font" type="font/woff2" crossorigin>
<script>${boot}</script>
<link rel="stylesheet" href="${up}assets/site.css?v=${build.v}">
<script type="application/ld+json">${ld}</script>
</head>
<body>${body}
<script type="application/json" id="lock">${JSON.stringify(build.lock)}</script>
<script type="application/json" id="i18n">${data}</script>
<script src="${up}assets/js/gsap.min.js" defer></script>
<script src="${up}assets/js/ScrollTrigger.min.js" defer></script>
<script src="${up}assets/js/site.js?v=${build.v}" defer></script>
</body>
</html>
`;
}
