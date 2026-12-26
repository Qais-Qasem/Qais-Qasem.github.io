(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  const I = JSON.parse($('#i18n').textContent);
  const L = () => (root.lang === 'ar' ? 0 : 1);
  const say = (k) => I.a[k][L()];
  // motion runs on every device; the switch in the footer is the one thing that stops it
  const calm = root.classList.contains('calm');
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };

  /* ───────── one fixed screen height ─────────
     Browser bars on phones slide in and out while you scroll, and some apps resize the page with them.
     Sizes use --sh (1% of the first height), so nothing above the reader changes and the page never jumps. */
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  let across = root.clientWidth;
  const fixHeight = () => { if (innerHeight > 300) root.style.setProperty('--sh', `${innerHeight / 100}px`); };
  if (!root.style.getPropertyValue('--sh')) fixHeight();
  addEventListener('resize', () => { if (mouse.matches || root.clientWidth !== across) { across = root.clientWidth; fixHeight(); } }, { passive: true });

  /* ───────── top bar and reading progress ───────── */
  const top = $('.top'), burger = $('#burger');
  const links = $$('.top-nav a'), byId = new Map(links.map((a) => [a.hash.slice(1), a])), parts = $$('main > section');
  let queued = false, lit = null;
  // the ruler under the bar: its own teeth turn red one after the other on the way down
  const edge = $('.top-rule');
  let teeth = [], red = 0;
  const cutTeeth = () => {
    const n = Math.floor((root.clientWidth - 1) / 12) + 1;
    if (n === teeth.length) return;
    teeth = Array.from({ length: n }, (_, k) => { const i = d.createElement('i'); i.style.setProperty('--k', k); return i; });
    edge.replaceChildren(...teeth); red = 0;
  };
  const onScroll = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    const to = max > 0 ? Math.round(Math.min(1, Math.max(0, scrollY / max)) * teeth.length) : 0;
    if (to !== red) {
      if (red) teeth[red - 1].classList.remove('tp');
      while (red < to) teeth[red++].classList.add('r');
      while (red > to) teeth[--red].classList.remove('r');
      if (red) teeth[red - 1].classList.add('tp');
    }
    top.classList.toggle('on', scrollY > 24);
    // the nav marks where you are
    const y = innerHeight * 0.42;
    let at = null;
    for (const s of parts) { if (s.getBoundingClientRect().top > y) break; at = byId.get(s.id) || null; }
    if (at !== lit) { if (lit) lit.removeAttribute('aria-current'); if (at) at.setAttribute('aria-current', 'true'); lit = at; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { cutTeeth(); onScroll(); }, { passive: true });
  cutTeeth(); onScroll();

  const menu = (open) => { top.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', say(open ? 'a.close' : 'a.menu')); };
  burger.addEventListener('click', () => menu(!top.classList.contains('open')));
  $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } });
  d.addEventListener('click', (e) => { if (top.classList.contains('open') && !e.target.closest('.top')) menu(false); });


  /* ───────── language: text, attributes, direction, then the layout follows ───────── */
  const langLink = $('#lang');
  function setLang(lang) {
    const i = lang === 'ar' ? 0 : 1;
    root.lang = lang; root.dir = i ? 'ltr' : 'rtl';
    $$('[data-i]').forEach((e) => { const v = I.t[e.dataset.i]; if (v) e.innerHTML = v[i]; });
    $$('[data-a]').forEach((e) => e.dataset.a.split(';').forEach((p) => { const c = p.indexOf(':'); e.setAttribute(p.slice(0, c), I.a[p.slice(c + 1)][i]); }));
    d.title = I.a['meta.title'][i];
    $('meta[name=description]').content = I.a['meta.desc'][i];
    langLink.hreflang = i ? 'ar' : 'en';
    write(); if (lkS.dataset.k) note(lkS.dataset.k);
  }
  // keep the reader on the same line of the same section when heights change
  const hold = () => {
    const y = innerHeight * 0.35;
    const s = $$('main > section, footer').find((e) => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    if (!s || scrollY < 40) return () => {};
    const r = s.getBoundingClientRect(), p = (y - r.top) / r.height;
    return () => { const n = s.getBoundingClientRect(); scrollTo({ top: scrollY + n.top + p * n.height - y, behavior: 'instant' }); };
  };
  langLink.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const next = root.lang === 'ar' ? 'en' : 'ar';
    const swap = () => {
      const back = hold();
      root.classList.add('settled');
      if (live) root.classList.add('turn');
      setLang(next); watch(); menu(false); motion(); lay(); back(); onScroll();
    };
    try { history.replaceState(null, '', `?lang=${next}${location.hash}`); } catch (err) { /* file:// */ }
    const live = !calm && !!d.startViewTransition;
    if (calm) return swap();
    if (live) return d.startViewTransition(swap).finished.finally(() => root.classList.remove('turn'));
    // older browsers: the ruler pulls a sheet of paper across, the page turns under it
    if (root.classList.contains('sheet')) return;
    const w = $('.wiper'), side = next === 'ar' ? -1 : 1;
    root.classList.add('sheet');
    const ride = (from, to, easing) => w.animate([{ transform: `translateX(${from * side}%)` }, { transform: `translateX(${to * side}%)` }], { duration: innerWidth > 860 ? 680 : 420, easing, fill: 'both' });
    ride(-100, 0, 'cubic-bezier(.6,0,.8,.6)').onfinish = () => { swap(); ride(0, 100, 'cubic-bezier(.2,.4,.3,1)').onfinish = () => { root.classList.remove('sheet'); w.getAnimations().forEach((x) => x.cancel()); }; };
  });

  /* ───────── light and dark ───────── */
  const bar = $('#tc');
  const paintBar = () => { bar.content = root.dataset.theme === 'dark' ? '#1A2745' : '#F2CF55'; };
  paintBar();
  $('#theme').addEventListener('click', () => {
    const swap = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; paintBar(); };
    store('theme', root.dataset.theme === 'dark' ? 'light' : 'dark');
    if (!d.startViewTransition || calm) return swap();
    const b = $('#theme').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    root.style.setProperty('--x', `${x}px`); root.style.setProperty('--y', `${y}px`);
    root.style.setProperty('--r', `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px`);
    root.classList.add('dusk');
    d.startViewTransition(swap).finished.finally(() => root.classList.remove('dusk'));
  });

  /* ───────── videos: loaded near the screen, playing only on it ───────── */
  const group = (v) => (v.closest('#clients') ? 'clients' : v.closest('#montage') ? 'montage' : v.id === 'film-v' ? 'main' : 'film');
  const hushed = { clients: calm, montage: calm, film: calm, main: calm };
  const loops = $$('video[data-src]');
  // phones and data savers get the smaller file
  loops.forEach((v) => { if (v.dataset.small && (innerWidth < 860 || (navigator.connection && navigator.connection.saveData))) v.dataset.src = v.dataset.small; });
  let blocked = false;
  const run = (v) => {
    if (v.near && !v.src) { v.src = v.dataset.src; }
    if (v.seen && !hushed[group(v)] && !d.hidden) { if (v.near) v.play().catch(() => { blocked = true; }); } else if (!v.paused) v.pause();
  };
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !hushed[group(e.target)]) { e.target.near = true; near.unobserve(e.target); run(e.target); } }), { rootMargin: '500px 0px' });
  const seen = new IntersectionObserver((es) => es.forEach((e) => { e.target.seen = e.isIntersecting; run(e.target); }), { threshold: 0.2 });
  loops.forEach((v) => {
    v.muted = true; near.observe(v); seen.observe(v);
    // some Safari versions stop a looping video when it wraps round instead of starting it again
    v.addEventListener('pause', () => { if (v.currentTime < 0.2) setTimeout(() => run(v), 120); });
  });
  // first pictures come early for what is close, and for the rest once the page itself has arrived
  const paint = (v) => { const u = v.dataset.poster; if (u && !v.poster) { v.poster = u; v.style.backgroundImage = `url("${u}")`; } };
  const soon = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { soon.unobserve(e.target); paint(e.target); } }), { rootMargin: '1100px 0px' });
  loops.forEach((v) => soon.observe(v));
  addEventListener('load', () => setTimeout(() => loops.forEach(paint), 400));
  d.addEventListener('visibilitychange', () => loops.forEach(run));
  // battery savers refuse autoplay until the first touch, so ask again then
  ['pointerup', 'touchend', 'keydown'].forEach((n) => addEventListener(n, () => { if (blocked) { blocked = false; loops.forEach(run); } }, { passive: true }));
  $$('.hush').forEach((b) => {
    const g = b.dataset.hush, show = () => b.setAttribute('aria-pressed', hushed[g]);
    show();
    b.addEventListener('click', () => {
      hushed[g] = !hushed[g]; show();
      loops.filter((v) => group(v) === g).forEach((v) => { if (!hushed[g]) v.near = true; run(v); });
    });
  });

  /* ───────── player ───────── */
  const player = $('#player'), pv = $('video', player), pi = $('img', player);
  const show = (film) => { pv.hidden = !film; pi.hidden = film; };
  $$('[data-play]').forEach((b) => b.addEventListener('click', () => {
    pv.src = `${I.up}assets/video/${b.dataset.play}.mp4`;
    pv.poster = `${I.up}assets/img/${b.dataset.play}.webp`;
    show(true);
    player.showModal();
    pv.play().catch(() => {});
  }));
  $$('[data-zoom]').forEach((b) => b.addEventListener('click', () => { pi.src = `${I.up}assets/img/${b.dataset.zoom}.webp`; show(false); player.showModal(); }));
  $('#player-x').addEventListener('click', () => player.close());
  player.addEventListener('click', (e) => { if (e.target === player || e.target === pi) player.close(); });
  player.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); });

  /* ───────── before and after ─────────
     One clip holds both takes side by side, so they can never drift apart. A thread hangs between them: the hand pulls one point,
     the two ends slide after it, and the edge between the takes is the curve of the thread itself. */
  const ba = $('#ba'), board = $('.ba-card', ba), view = $('.ba-view', ba), can = $('canvas', ba), g2 = can.getContext('2d'), bv = $('video', ba), bi = $('img', ba), range = $('.ba-range', ba);
  const strand = $$('.th-l', ba), pin = $('.th-pin', ba), foot = $('.th-end', ba), tag = $('.th-tag', ba), marks = $$('.ba-scale i', ba), tagA = $('.ba-a', ba), tagB = $('.ba-b', ba), noteB = $('.ba-note', ba);
  // s: the ends, m: the point that is held, y: its height, to: where the ends are going; all in pixels of the picture
  const th = { p: 0.5, w: 0, h: 0, s: 0, vs: 0, m: 0, vm: 0, y: 0, vy: 0, to: 0, px: 0, py: 0, held: false, on: false, last: 0 };
  const xOf = (p) => (root.dir === 'rtl' ? 1 - p : p) * th.w;
  let ready = false, rolled = false, reds = -1;
  const curve = (kx, ky) => {
    const s = th.s * kx, m = th.m * kx, y = th.y * ky, h = th.h * ky;
    return [s, y * 0.5, m, y * 0.45, m, y, m, y + (h - y) * 0.55, s, y + (h - y) * 0.5, s, h];
  };
  // the clip is read once per film frame into `both`; pulling the thread only cuts that copy again, which is far cheaper
  const both = d.createElement('canvas'), g3 = both.getContext('2d');
  let fresh = true, filled = false;
  function draw() {
    // once the clip has shown a frame the still never comes back, so nothing blinks when it starts over
    const src = bv.readyState > 1 ? bv : (ready && !rolled ? bi : null);
    if (!th.w || (!src && !filled)) return;
    const W = can.width, H = can.height, rtl = root.dir === 'rtl';
    if (both.width !== W * 2) { both.width = W * 2; both.height = H; fresh = true; }
    if (src && (fresh || !filled || (src === bv && !rolled))) { g3.drawImage(src, 0, 0, W * 2, H); fresh = false; filled = true; rolled = src === bv; }
    const c = curve(W / th.w, H / th.h), lo = Math.max(0, Math.floor(Math.min(c[0], c[4])) - 2), hi = Math.min(W, Math.ceil(Math.max(c[0], c[4])) + 2);
    // each take is only copied where it shows; the raw one sits on the reading-start side
    const copy = (from, a, b) => { if (b > a) g2.drawImage(both, from + a, 0, b - a, H, a, 0, b - a, H); };
    copy(W, rtl ? 0 : lo, rtl ? hi : W);
    if (th.p < 0.004 && !th.on) return;
    const side = rtl ? W + 40 : -40;
    g2.save(); g2.beginPath(); g2.moveTo(side, 0); g2.lineTo(c[0], 0);
    g2.bezierCurveTo(c[0], c[1], c[2], c[3], c[4], c[5]); g2.bezierCurveTo(c[6], c[7], c[8], c[9], c[10], c[11]);
    g2.lineTo(side, H); g2.closePath(); g2.clip(); copy(0, rtl ? lo : 0, rtl ? W : hi); g2.restore();
  }
  const paintThread = () => {
    const f = (n) => n.toFixed(1), c = curve(1, 1).map(f), s = f(th.s);
    const path = `M${s} -3V0C${c.slice(0, 6).join(' ')} ${c.slice(6).join(' ')}V${f(th.h + 7)}`;
    strand.forEach((l) => l.setAttribute('d', path));
    pin.setAttribute('transform', `translate(${s} -4)`); foot.setAttribute('transform', `translate(${s} ${f(th.h + 5)})`);
    tag.setAttribute('transform', `translate(${f(th.m)} ${f(th.y)}) rotate(${f(Math.max(-11, Math.min(11, th.vm * 0.012)))})`);
    const part = root.dir === 'rtl' ? th.w - th.s : th.s, n = th.w ? Math.round((part / th.w) * 40) : 0;
    if (n !== reds) { marks.forEach((k, i) => k.classList.toggle('r', i <= n)); reds = n; }
    // a label steps aside before the thread can touch it
    const clear = tagA.offsetTop < 0;
    tagA.style.opacity = clear || part > tagA.offsetWidth + 34 ? 1 : 0;
    tagB.style.opacity = clear || th.w - part > tagB.offsetWidth + 34 ? 1 : 0;
    draw();
  };
  const tick = (now) => {
    let left = Math.min(0.12, Math.max(0.001, (now - th.last) / 1000)); th.last = now;
    const lim = th.w * 0.26;
    for (; left > 0; left -= 0.004) {
      const h = Math.min(left, 0.004), goal = th.held ? th.px : th.to;
      th.vs += ((th.held ? 170 : 190) * (goal - th.s) - (th.held ? 21 : 19) * th.vs) * h;
      th.vm += (th.held ? 2600 * (th.px - th.m) - 100 * th.vm : 640 * (th.s - th.m) - 9.5 * (th.vm - th.vs)) * h;
      th.vy += (900 * (th.py - th.y) - 60 * th.vy) * h;
      th.s += th.vs * h; th.m += th.vm * h; th.y += th.vy * h;
      if (th.s < 0 || th.s > th.w) { th.s = Math.max(0, Math.min(th.w, th.s)); th.vs = 0; }
      const gap = th.m - th.s;
      if (Math.abs(gap) > lim) { if (th.held) th.s = th.m - Math.sign(gap) * lim; else { th.m = th.s + Math.sign(gap) * lim; th.vm = th.vs; } }
      th.m = Math.max(0, Math.min(th.w, th.m));
    }
    const goal = th.held ? th.px : th.to;
    if (Math.abs(th.s - goal) + Math.abs(th.m - th.s) + Math.abs(th.y - th.py) < 0.3 && Math.abs(th.vs) + Math.abs(th.vm) + Math.abs(th.vy) < 6) { th.s = th.m = goal; th.y = th.py; th.vs = th.vm = th.vy = 0; th.on = false; }
    paintThread();
    if (th.on) requestAnimationFrame(tick);
  };
  const kick = () => {
    if (calm) { th.s = th.m = th.held ? th.px : th.to; th.y = th.py; return paintThread(); }
    if (!th.on) { th.on = true; th.last = performance.now(); requestAnimationFrame(tick); }
  };
  // measures the frame again and hangs the thread straight: at the start, after a resize and after a change of language
  const lay = () => {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w) return;
    const at = th.h ? th.py / th.h : 0.56, dots = Math.min(720, Math.round(w * Math.min(2, devicePixelRatio || 1)));
    if (can.width !== dots) { can.width = dots; can.height = Math.round((dots * 16) / 9); }
    th.w = w; th.h = h; th.to = th.px = th.s = th.m = xOf(th.p); th.y = th.py = at * h; th.vs = th.vm = th.vy = 0; reds = -1;
    paintThread();
  };
  new ResizeObserver(lay).observe(view); lay();
  if (bi.complete && bi.naturalWidth) { ready = true; draw(); }
  bi.addEventListener('load', () => { ready = true; draw(); });
  bv.addEventListener('seeked', () => { fresh = true; if (!th.on) draw(); });
  bi.loading = 'eager';

  let grip = null, ghost = 0;
  const pull = (e) => {
    const r = view.getBoundingClientRect();
    th.px = th.to = Math.max(0, Math.min(th.w, e.clientX - r.left)); th.py = Math.max(th.h * 0.1, Math.min(th.h * 0.92, e.clientY - r.top));
    th.p = th.w ? (root.dir === 'rtl' ? th.w - th.px : th.px) / th.w : 0.5; range.value = th.p * 100;
    blend(); kick();
  };
  // a finger already belongs to the element it touched; taking it over makes that element report the finger as gone, which drops the thread
  const grab = (e) => { th.held = true; board.classList.add('held'); noteB.style.opacity = 0; if (e.pointerType === 'mouse') board.setPointerCapture(e.pointerId); pull(e); };
  board.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return;
    ghost++; th.held = false; grip = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'touch') { e.preventDefault(); board.classList.add('hand'); range.focus({ preventScroll: true }); return grab(e); }
    // a finger may only be scrolling past, so it has to move sideways first; on the tag itself that is decided sooner
    const r = view.getBoundingClientRect();
    grip.near = Math.hypot(e.clientX - r.left - th.m, e.clientY - r.top - th.y) < 52;
    if (grip.near) board.classList.add('held');
  });
  board.addEventListener('pointermove', (e) => {
    if (!grip || grip.id !== e.pointerId) return;
    if (th.held) return pull(e);
    const dx = Math.abs(e.clientX - grip.x), dy = Math.abs(e.clientY - grip.y);
    if (dx > 3 && dx > dy * (grip.near ? 0.6 : 1)) grab(e);
  });
  // while the thread is in the hand the page must not start to scroll under it
  board.addEventListener('touchmove', (e) => { if (th.held && grip && e.cancelable) e.preventDefault(); }, { passive: false });
  const release = (e) => {
    if (!grip || grip.id !== e.pointerId) return;
    const tap = !th.held && e.type === 'pointerup' && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 10;
    grip = null;
    if (tap) { noteB.style.opacity = 0; pull(e); }
    th.held = false; board.classList.remove('held'); kick();
  };
  ['pointerup', 'pointercancel'].forEach((n) => board.addEventListener(n, release));
  board.addEventListener('lostpointercapture', (e) => { if (e.target === board) release(e); });
  board.addEventListener('dragstart', (e) => e.preventDefault());
  range.addEventListener('keydown', () => board.classList.remove('hand'));
  range.addEventListener('blur', () => board.classList.remove('hand'));
  range.addEventListener('input', () => { ghost++; th.p = range.value / 100; th.to = th.px = xOf(th.p); noteB.style.opacity = 0; blend(); kick(); });
  // the first time it is seen, the thread is plucked once to show that it moves
  new IntersectionObserver((es, o) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    if (calm || th.p !== 0.5) return;
    const me = ++ghost, from = xOf(0.5), way = (root.dir === 'rtl' ? -1 : 1) * th.w * 0.24;
    let t0 = 0;
    const show1 = (now) => {
      if (me !== ghost) return;
      t0 = t0 || now;
      const q = Math.min(1, (now - t0) / 620), ease = 1 - (1 - q) ** 3;
      th.held = now - t0 < 760; th.px = from + way * ease; kick();
      if (th.held) requestAnimationFrame(show1); else th.px = th.to = from;
    };
    setTimeout(() => requestAnimationFrame(show1), 450);
  }), { threshold: 0.6 }).observe(board);

  // sound: the clip carries the raw voice on the left channel and the finished mix on the right, and the thread mixes them
  const soundBA = $('#ba-sound'), Audio1 = window.AudioContext || window.webkitAudioContext;
  let mix = null;
  function blend() {
    if (!mix) return;
    const q = (th.p * Math.PI) / 2, t = mix.c.currentTime;
    mix.raw.gain.setTargetAtTime(Math.sin(q), t, 0.03); mix.cut.gain.setTargetAtTime(Math.cos(q), t, 0.03);
  }
  const hear = (on) => {
    if (on && !mix) {
      const c = new Audio1(), two = c.createChannelSplitter(2), raw = c.createGain(), cut = c.createGain();
      c.createMediaElementSource(bv).connect(two); two.connect(raw, 0); two.connect(cut, 1); raw.connect(c.destination); cut.connect(c.destination);
      mix = { c, raw, cut };
      // iPhones silence this kind of sound with the ring switch unless it is declared as playback
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (err) { /* older iPhones */ }
    }
    bv.muted = !on; soundBA.setAttribute('aria-pressed', on);
    if (!on) return;
    mix.c.resume(); blend();
    if (hushed.montage) $('.hush', ba).click();
    bv.near = true; if (!bv.src) bv.src = bv.dataset.src;
    bv.play().catch(() => hear(false));
  };
  if (Audio1) soundBA.addEventListener('click', () => hear(bv.muted)); else soundBA.hidden = true;
  new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && !bv.muted) hear(false); })).observe(board);
  $$('[data-play]').forEach((b) => b.addEventListener('click', () => { if (!bv.muted) hear(false); }));

  const frame = () => { fresh = true; if (!th.on) draw(); if (!bv.paused) next(); };
  const next = () => (bv.requestVideoFrameCallback ? bv.requestVideoFrameCallback(frame) : requestAnimationFrame(frame));
  bv.addEventListener('play', next);

  /* ───────── the film and its shot list share one clock ───────── */
  const film = $('#film-v'), rule = $('.reel-rule'), scaleR = $('.rr'), ticks = $$('.rr i'), shots = $$('.shot'), playB = $('#film-play'), soundB = $('#film-sound'), clock = $('#film-t'), nth = $('#film-n');
  // `want` is the second someone asked for: the ruler and the card show it at once, the film catches up when it can
  let at = 0, lit2 = 0, want = null, sent = null;
  const mark = (k) => {
    if (k < 0 || k === at) return;
    shots[at].removeAttribute('aria-current'); shots[k].setAttribute('aria-current', 'true');
    at = k; nth.textContent = `${k + 1}/${shots.length}`;
    rule.style.setProperty('--a', shots[k].dataset.from); rule.style.setProperty('--b', shots[k].dataset.to);
  };
  const sync = () => {
    const t = Math.min(10, want === null ? film.currentTime : want), n = t ? Math.floor(t * 4) + 1 : 0;
    if (n !== lit2) {
      ticks.forEach((k, i) => { k.classList.toggle('r', i < n); k.classList.toggle('tp', i === n - 1); });
      lit2 = n;
    }
    const s = t.toFixed(1);
    if (clock.textContent !== s) clock.textContent = s;
    mark(shots.findIndex((b) => t >= +b.dataset.from && t < +b.dataset.to));
  };
  const beat = () => { sync(); if (!film.paused) requestAnimationFrame(beat); };
  film.addEventListener('play', () => { playB.classList.add('on'); beat(); });
  film.addEventListener('pause', () => { playB.classList.remove('on'); sync(); });
  const aim = () => { if (want !== null && film.readyState) { sent = want; film.currentTime = want; } };
  film.addEventListener('loadedmetadata', aim);
  film.addEventListener('seeked', () => { if (want === sent) want = null; else aim(); sync(); });
  const wake = () => { film.near = true; if (!film.src) film.src = film.dataset.src; if (!film.readyState && film.networkState !== 2) { film.preload = 'auto'; film.load(); } };
  playB.addEventListener('click', () => { wake(); hushed.main = !film.paused; if (film.paused) film.play().catch(() => {}); else film.pause(); });
  soundB.addEventListener('click', () => { film.muted = !film.muted; soundB.setAttribute('aria-pressed', !film.muted); if (!film.muted) { wake(); hushed.main = false; film.play().catch(() => {}); } });
  const seek = (t, play) => {
    want = t; sync(); wake();
    if (!film.seeking) aim();
    if (play) { hushed.main = false; film.play().catch(() => {}); }
  };
  let swiped = false;
  shots.forEach((s) => s.addEventListener('click', () => {
    if (swiped) { swiped = false; return; }
    const r = film.getBoundingClientRect();
    if (r.bottom < 160 || r.top > innerHeight - 160) film.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    seek(+s.dataset.from + 0.02, true);
  }));
  // phones: swipe the card for the next shot, drag along the ruler for any second
  const stage = matchMedia('(max-width:860px)'), deck = $('.shots');
  let hold1 = null;
  const letGo = (e) => {
    if (!hold1) return;
    const { x, t, el } = hold1, dx = e.clientX - x, fast = Math.abs(dx) / Math.max(1, e.timeStamp - t) > 0.35;
    hold1 = null; deck.classList.remove('drag'); el.style.transform = '';
    if (e.type === 'pointercancel' || Math.abs(dx) < (fast ? 18 : 60)) return;
    swiped = e.pointerType === 'mouse';
    const on = (dx < 0) === (root.dir === 'ltr') ? 1 : -1, k = (at + on + shots.length) % shots.length;
    deck.style.setProperty('--in', dx < 0 ? 1 : -1);
    mark(k); seek(+shots[k].dataset.from + 0.02, true);
    setTimeout(() => deck.style.setProperty('--in', 'var(--dir)'), 420);
  };
  deck.addEventListener('pointerdown', (e) => { swiped = false; if (stage.matches) hold1 = { x: e.clientX, t: e.timeStamp, el: shots[at] }; });
  addEventListener('pointermove', (e) => {
    if (!hold1) return;
    const dx = e.clientX - hold1.x;
    if (Math.abs(dx) > 6) { deck.classList.add('drag'); hold1.el.style.transform = `translateX(${dx * 0.6}px)`; }
  }, { passive: true });
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  let hand = null;
  const slideTo = (e) => {
    const r = scaleR.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const t = (root.dir === 'rtl' ? 1 - f : f) * 9.95;
    seek(t, false);
  };
  scaleR.addEventListener('pointerdown', (e) => { if (!stage.matches) return; hand = !film.paused; film.pause(); scaleR.setPointerCapture(e.pointerId); slideTo(e); });
  scaleR.addEventListener('pointermove', (e) => { if (hand !== null) slideTo(e); });
  const drop = (e) => { if (hand === null) return; if (e.type === 'pointerup') slideTo(e); if (hand) film.play().catch(() => {}); hand = null; };
  scaleR.addEventListener('pointerup', drop); scaleR.addEventListener('pointercancel', drop);

  /* ───────── things that wait to be looked at ───────── */
  $$('.views-b li').forEach((li, i) => li.style.setProperty('--n', i));
  if (!calm) root.classList.add('mo');
  const once = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); once.unobserve(e.target); } }), { threshold: 0.35 });
  const watch = () => $$('mark, .views-b, .mw-fig, .more, .cl-row, .pr-row').forEach((e) => { if (!e.classList.contains('in')) once.observe(e); });
  watch();

  /* ───────── see more: the strip opens the rest of its section where it stands ───────── */
  const settleRows = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(true); strips.forEach((f) => f()); onScroll(); };
  const rise = (els) => { if (!calm) els.forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: Math.min(i, 5) * 55, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })); };
  $$('.more').forEach((b) => b.addEventListener('click', () => {
    const f = b.closest('.fold,.fold-s'), open = !f.classList.contains('open'), y = b.getBoundingClientRect().top;
    const hid = $$('.x,.xs', f).filter((e) => !e.offsetParent);
    f.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    // closing keeps the strip under the finger
    if (open) rise(hid); else scrollTo({ top: scrollY + b.getBoundingClientRect().top - y, behavior: 'instant' });
    settleRows();
  }));

  /* all five services fit one screen. A phone opens each one under its name; a computer keeps the names
     still and shows the chosen one beside them, on click, on focus or when the mouse rests on a name */
  const small = matchMedia('(max-width:640px)'), rows = $$('.svc-row'), names = rows.map((r) => $('.svc-b', r));
  const tell = () => rows.forEach((r, i) => names[i].setAttribute('aria-expanded', r.classList.contains(small.matches ? 'open' : 'on')));
  const pick1 = (k) => { rows.forEach((r, i) => r.classList.toggle('on', i === k)); tell(); };
  names.forEach((b, k) => {
    let rest = 0;
    b.addEventListener('click', () => {
      if (!small.matches) return pick1(k);
      if (rows[k].classList.toggle('open')) rise([...$('.svc-pan', rows[k]).children]);
      tell(); settleRows();
    });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !small.matches) rest = setTimeout(pick1, 130, k); });
    b.addEventListener('pointerleave', () => clearTimeout(rest));
  });
  tell(); small.addEventListener('change', tell);

  /* rows that swipe get a short ruler: its red teeth show how much of the row you have seen */
  const strips = $$('.cl-row, .pr-row, .covers ul').map((row) => {
    const sw = d.createElement('div'), bits = Array.from({ length: 26 }, () => d.createElement('i'));
    sw.className = 'sw'; sw.setAttribute('aria-hidden', 'true'); sw.append(...bits); row.after(sw);
    let was = -1, busy = false;
    const draw2 = () => {
      busy = false;
      const over = row.scrollWidth - row.clientWidth > 8;
      sw.classList.toggle('on', over);
      const n = over ? Math.round(((Math.abs(row.scrollLeft) + row.clientWidth) / row.scrollWidth) * bits.length) : 0;
      if (n !== was) { bits.forEach((e, k) => e.classList.toggle('r', k < n)); was = n; }
    };
    row.addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(draw2); } }, { passive: true });
    draw2();
    return draw2;
  });
  addEventListener('resize', () => strips.forEach((f) => f()), { passive: true });

  /* ───────── the conversation ───────── */
  const chat = $('#chat'), lines = $$('li', chat);
  let timers = [];
  function talk() {
    timers.forEach(clearTimeout); timers = [];
    if (calm) { lines.forEach((l) => l.classList.add('in')); return; }
    lines.forEach((l) => l.classList.remove('in'));
    lines.forEach((l, i) => timers.push(setTimeout(() => l.classList.add('in'), 250 + i * 850)));
  }
  $('#replay').addEventListener('click', () => { reach.disconnect(); told = upTo = lines.length; talk(); });
  // the first time, every line comes in as the reader reaches it; a fast scroll never lands on an empty wall
  let told = calm ? lines.length : 0, upTo = 0, telling = false;
  const speak = () => {
    if (told >= upTo) { telling = false; return; }
    telling = true; lines[told++].classList.add('in');
    setTimeout(speak, innerWidth > 860 ? 380 : 110);
  };
  const reach = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    reach.unobserve(e.target); upTo = Math.max(upTo, lines.indexOf(e.target) + 1);
    // whatever has already gone past the top is simply there
    while (told < upTo && lines[told].getBoundingClientRect().bottom < 90) lines[told++].classList.add('in');
    if (!telling) speak();
  }));
  if (calm) talk(); else lines.forEach((l) => reach.observe(l));

  /* ───────── WhatsApp: the chat with my number, message already written ─────────
     iPhones open wa.me links in the app by themselves. On Android wa.me can stop at a web page whose big
     button opens WhatsApp with no chat and no text, so the link there is the app's own address, the same one
     WhatsApp's page uses. Computers get the desktop app and then WhatsApp Web. */
  const ua = navigator.userAgent, android = /Android/i.test(ua);
  const apple = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const box = $('#wa'), boxN = $('#wa-n'), boxT = $('#wa-t');
  const way = (n, text) => {
    const m = encodeURIComponent(text), q = `send/?phone=${n}&text=${m}&type=phone_number&app_absent=0`;
    return { app: `whatsapp://${q}`, page: `https://api.whatsapp.com/${q}`, web: `https://web.whatsapp.com/${q}`, link: `https://wa.me/${n}?text=${m}` };
  };
  const form = $('#msg'), out = $('#msg-out'), chats = $$('a[data-wa]');
  let chosen = false, words = new Map();
  function write() {
    const pick = (n) => $('span', $(`input[name=${n}]:checked`, form).parentNode).textContent;
    const text = say('co.msg').replace('{f}', pick('f')).replace('{s}', pick('s'));
    out.textContent = text;
    // once someone fills the form, every WhatsApp button carries that message
    chats.forEach((a) => {
      const m = a.dataset.say ? say(a.dataset.say) : chosen || a.id === 'msg-go' ? text : say('wa.hi'), to = way(a.dataset.wa, m);
      words.set(a, m);
      a.href = android ? to.app : to.link;
      if (android) a.removeAttribute('target');
    });
  }
  form.addEventListener('change', () => { chosen = true; write(); });
  form.addEventListener('submit', (e) => e.preventDefault());

  const gone = (ms, then) => {
    // runs `then` only when no app took over the screen
    let left = false;
    const off = () => { left = true; };
    addEventListener('blur', off); addEventListener('pagehide', off); d.addEventListener('visibilitychange', off);
    setTimeout(() => {
      removeEventListener('blur', off); removeEventListener('pagehide', off); d.removeEventListener('visibilitychange', off);
      if (!left && !d.hidden) then();
    }, ms);
  };
  const card = (n, text, to) => {
    boxN.textContent = n.replace(/^(972)(\d\d)(\d{3})(\d{4})$/, '+$1 $2 $3 $4').replace(/^(962)(\d)(\d{4})(\d{4})$/, '+$1 $2 $3 $4');
    boxT.textContent = text;
    $('#wa-web').href = to.web; $('#wa-app').href = to.app; $('#wa-again').href = to.app; $('#wa-page').href = to.page;
    box.classList.toggle('an', android);
    $('#wa-copy span').textContent = say('wa.copy'); $('#wa-copy-t span').textContent = say('wa.copyT');
    if (!box.open) box.showModal();
  };
  if (!apple) d.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-wa]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const n = a.dataset.wa, text = words.get(a), to = way(n, text);
    // Android follows the link itself; the card waits behind the app in case the chat did not come up
    if (android) { setTimeout(() => card(n, text, to), 900); return; }
    e.preventDefault();
    card(n, text, to);
    // Chrome, Brave and Edge ignore an app address nobody handles; Firefox and Safari show an error, so they go to the web
    if (window.chrome) { location.href = to.app; gone(1500, () => { window.open(to.web, '_blank', 'noopener'); }); } else window.open(to.web, '_blank', 'noopener');
  });
  $('#wa-x').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  const copies = (b, src, clean) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(clean(src.textContent)); $('span', b).textContent = say('wa.copied'); }
    catch (e) { getSelection().selectAllChildren(src); }
  });
  copies($('#wa-copy'), boxN, (v) => v.replace(/ /g, '')); copies($('#wa-copy-t'), boxT, (v) => v);

  /* ───────── the last section opens with a code ─────────
     The page carries only its encrypted form. The code unwraps the key, the key opens the text; nothing is sent anywhere. */
  const lk = $('#lk'), lkI = $('#lk-in'), lkS = $('#lk-s'), lkO = $('#lk-out'), lkT = $$('.lk-r i'), sealed = JSON.parse($('#lock').textContent);
  const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
  const tidy = (v) => v.replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x660).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const unseal = async (key, b) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12)));
  async function reveal(raw) {
    const got = await unseal(await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), bytes(sealed.d));
    const { t, html } = JSON.parse(new TextDecoder().decode(got)), i = root.lang === 'ar' ? 0 : 1;
    Object.assign(I.t, t);
    lkO.innerHTML = html;
    $$('[data-i]', lkO).forEach((e) => { e.innerHTML = t[e.dataset.i][i]; });
    lk.hidden = true; lkO.hidden = false;
    settleRows();
  }
  async function keyFrom(code) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
    const own = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(sealed.s), iterations: sealed.r }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    for (const k of sealed.k) { try { return await unseal(own, bytes(k)); } catch (e) { /* someone else's slot */ } }
    return null;
  }
  const note = (k) => { lkS.textContent = k ? say(k) : ''; lkS.dataset.k = k; lkI.setAttribute('aria-invalid', k === 'lk.no'); };
  lkI.addEventListener('input', () => { const n = tidy(lkI.value).length; lkT.forEach((e, i) => e.classList.toggle('r', i < n)); if (lkS.dataset.k === 'lk.no') note(''); });
  let trying = false;
  lk.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = tidy(lkI.value);
    if (trying) return;
    if (!code) { lkI.focus(); return; }
    trying = true; note('lk.wait');
    try {
      const raw = await keyFrom(code);
      await reveal(raw);
      // a refresh in this tab does not ask again
      try { sessionStorage.setItem('how', btoa(String.fromCharCode(...raw))); } catch (err) { /* storage off */ }
      lkO.focus({ preventScroll: true }); rise([...lkO.children]);
    } catch (err) { note('lk.no'); lkI.focus(); }
    trying = false;
  });
  try { const kept = sessionStorage.getItem('how'); if (kept) reveal(bytes(kept)).catch(() => sessionStorage.removeItem('how')); } catch (e) { /* storage off */ }

  /* ───────── Shakkil-Net, running in the page ───────── */
  const skF = $('#sk-form'), skI = $('#sk-in'), skO = $('#sk-out'), skS = $('#sk-state');
  let net;
  async function shakkil(text) {
    text = text.replace(/[\u064B-\u0652\u0670]/g, '').replace(/\s+/g, ' ').trim();
    if (!text) { skI.focus(); return; }
    try {
      if (!net) { skS.textContent = say('pr.3.load'); const base = new URL(`${I.up}assets/shakkil/`, d.baseURI).href; const m = await import(`${base}shakkil.js`); await m.load(base); net = m; }
      skO.textContent = net.diacritize(text);
      skS.textContent = '';
    } catch (e) { net = null; skS.textContent = say('pr.3.fail'); }
  }
  skF.addEventListener('submit', (e) => { e.preventDefault(); shakkil(skI.value); });
  $('#sk-ex').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { skI.value = b.textContent; shakkil(b.textContent); } });

  /* ───────── scroll-driven pieces (GSAP) ───────── */
  let ctx;
  function motion() {
    if (ctx) { ctx.revert(); ctx = null; }
    const { gsap, ScrollTrigger } = window;
    if (calm || !gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const s = root.dir === 'rtl' ? -1 : 1, wide = innerWidth > 860;
    ctx = gsap.context(() => {
      // the logo is a disc, so it rolls in along the edge and stops upright: angle = distance / radius
      const logo = $('.qi-logo img');
      const far = () => logo.offsetWidth * (wide ? 1.25 : 1.1);
      gsap.fromTo(logo, { x: () => -s * far(), rotation: () => (-s * far() / (logo.offsetWidth / 2)) * (180 / Math.PI) },
        { x: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.qi', start: 'top 88%', end: wide ? 'top 12%' : 'top 40%', scrub: 0.5, invalidateOnRefresh: true } });
      // each print comes up together with its own caption, so nothing crosses a line of text
      if (wide) {
        gsap.timeline({ scrollTrigger: { trigger: '.cl-main', start: 'top 74%', once: true }, defaults: { duration: 0.75, ease: 'power4.out', stagger: 0.1, clearProps: 'all' } })
          .from('.cl-main .cl-card', { y: 56, opacity: 0 }, 0)
          .from('.cl-main .photo, .empty', { rotation: (i) => [4, -4, 3, -4, 1][i] }, 0);
        gsap.fromTo('.shotp-2', { y: 70 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.p1', start: 'top bottom', end: 'bottom top', scrub: 0.4 } });
      }
    });
  }
  const settle = () => root.classList.add('settled');
  setTimeout(settle, calm ? 0 : 2600);
  $('#calm').addEventListener('click', () => { store('motion', calm ? 'on' : 'off'); location.reload(); });
  addEventListener('load', () => { motion(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  let w = root.clientWidth, rz;
  addEventListener('resize', () => { if (root.clientWidth === w) return; w = root.clientWidth; clearTimeout(rz); rz = setTimeout(motion, 250); });

  write(); lay();
})();
