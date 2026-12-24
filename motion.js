// How the page moves: runes that become letters, the wall of blocks between sections, books in 3D and things that arrive on scroll.
const Motion = (() => {
  let on = true; const $ = (s, r = document) => r.querySelector(s), ease = q => 1 - (1 - q) ** 3;
  const OUT = 'cubic-bezier(.16,1,.3,1)';

  /* runes turn into letters, left to right */
  function decode(el, ms = 520) {
    if (!el) return; cancelAnimationFrame(el._d); const s = el._s && el.querySelector('.rune') ? el._s : el.textContent; el._s = null; if (!on || !s) { el.textContent = s; return; }
    el._s = s; if (/^H\d$/.test(el.tagName)) el.setAttribute('aria-label', s); const a = document.createElement('span'), b = document.createElement('span'); b.className = 'rune'; b.ariaHidden = 'true'; el.replaceChildren(a, b); let t0 = 0;
    const go = t => { t0 ||= t; const q = Math.min(1, (t - t0) / ms), n = Math.ceil(s.length * q); a.textContent = s.slice(0, n); b.textContent = s.slice(n, n + 14); b.style.opacity = 1; if (q < 1) el._d = requestAnimationFrame(go); else { el.textContent = s; el._s = null; } };
    b.textContent = s.slice(0, 14); el._d = requestAnimationFrame(go);
  }

  /* a wall of blocks closes from where you pressed, the section changes behind it, and it opens again */
  let cn, g, W = 0, H = 0, S = 0, cells = [], st = null, raf = 0;
  function wall(col, swap, at) {
    if (!on || document.hidden) { swap(); return; }
    if (st && !st.done) { st.swap = swap; st.col = col; return; }
    if (!cn) { cn = document.createElement('canvas'); cn.id = 'wall'; cn.ariaHidden = 'true'; document.body.append(cn); g = cn.getContext('2d'); }
    W = innerWidth; H = innerHeight; S = Math.max(44, Math.ceil(Math.max(W, H) / 17)); const r = Math.min(2, devicePixelRatio || 1); cn.width = W * r; cn.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); cn.hidden = false;
    const [ax, ay] = at || [W / 2, H], far = Math.hypot(Math.max(ax, W - ax), Math.max(ay, H - ay)); cells = [];
    for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) cells.push([x, y, Math.hypot(x + S / 2 - ax, y + S / 2 - ay) / far * .72 + Math.random() * .28, Math.random()]);
    st = {col, swap, done: false, t: 0}; clearTimeout(st.safe); const mine = st; mine.safe = setTimeout(() => flip(mine), 900); Sound.play('nav'); cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  const flip = s => { if (s.done) return; s.done = true; clearTimeout(s.safe); s.swap(); s.t1 = 0; };
  const IN = 330, HOLD = 40, OUTMS = 440;
  function step(t) {
    const s = st; if (!s) return; s.t ||= t; g.clearRect(0, 0, W, H);
    if (!s.done) { const q = (t - s.t) / IN; paintWall(s, d => ease(Math.max(0, Math.min(1, (q * 1.35 - d) / .35)))); if (q >= 1 + HOLD / IN) flip(s); }
    else { s.t1 ||= t; const q = (t - s.t1) / OUTMS; if (q >= 1) { cn.hidden = true; st = null; return; } paintWall(s, d => 1 - ease(Math.max(0, Math.min(1, (q * 1.35 - d) / .35)))); }
    raf = requestAnimationFrame(step);
  }
  function paintWall(s, f) {
    for (const [x, y, d, k] of cells) { const q = f(d); if (q <= 0) continue; const z = S * q, o = (S - z) / 2; g.globalAlpha = 1; g.fillStyle = k < .1 ? s.col : k < .3 ? '#1b1626' : '#120e1b'; g.fillRect(x + o, y + o, z + .6, z + .6); if (k < .1) { g.globalAlpha = .35; g.fillStyle = '#fff'; g.fillRect(x + o, y + o, z, Math.max(1, z * .07)); } }
  }

  /* things arrive the first time they are seen. The CSS decides how each kind arrives */
  const KINDS = '.bk,.tile,.steps>div,.fu,.co,.note,.ab article,.ttl>div,.newb article,.spines button,.log,.wrap h2,.fxg button,.gear button,.pick button,.slots>div,.kinds button,.faces a,.qst>div,.exps article';
  const io = new IntersectionObserver(L => { let i = 0; for (const x of L) { if (!x.isIntersecting) continue; const e = x.target; io.unobserve(e); e.style.setProperty('--i', Math.min(i++, 14)); e.classList.add('in'); if (e.tagName === 'H2') decode(e, 420); } }, {rootMargin: '0px 0px -6% 0px', threshold: .01});
  function scan(root) { if (!on || !root) return; for (const e of root.querySelectorAll(KINDS)) if (!e.classList.contains('rv')) { e.classList.add('rv'); io.observe(e); } }

  /* a filtered list: books that stay slide to their new place, new ones turn in */
  function relist(box, key, fill) {
    const old = new Map(); if (on) for (const e of box.children) { const r = e.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) old.set(e.dataset[key], r); }
    fill(); if (!on) return; if (!old.size) return scan(box.parentElement); let n = 0;
    for (const e of box.children) { const r = e.getBoundingClientRect(), o = old.get(e.dataset[key]); if (r.top > innerHeight + 100) { e.classList.add('rv'); io.observe(e); continue; }
      if (o) { if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) e.animate([{transform: `translate(${o.left - r.left}px,${o.top - r.top}px)`}, {transform: 'none'}], {duration: 340, easing: OUT}); }
      else e.animate([{opacity: 0, transform: 'perspective(700px) rotateY(-60deg)'}, {opacity: 1, transform: 'none'}], {duration: 320, delay: Math.min(n++, 12) * 18, easing: OUT, fill: 'backwards'}); }
  }

  /* a book in 3D that follows the pointer and can be spun */
  const tomeHTML = (t, c) => `<div class="tome" style="--c1:${mix(c, -.45)};--c2:${mix(c, -.68)}"><div class="tm"><i class="bkf"></i><i class="pgs r"></i><i class="pgs t"></i><i class="pgs u"></i><i class="spi" style="background-image:url(${spine(c)})"></i><i class="fro" style="background-image:url(${face(t, c)})"></i></div></div>`;
  let T = null, traf = 0;
  function tome(el) { // el holds one .tome
    untome(); const b = $('.tm', el); if (!b) return; const s = T = {b, el, ry: 34, spin: 0, rx: 8, vy: 0, tx: 0, ty: 0, drag: null, t: 0, n: 0}, put = () => b.style.transform = `rotateX(${s.rx}deg) rotateY(${s.ry + s.spin}deg)`; put(); if (!on) return;
    el.onpointerdown = e => { s.drag = [e.clientX, e.clientY]; s.vy = 0; el.setPointerCapture(e.pointerId); }; el.onpointerup = el.onpointercancel = () => s.drag = null;
    el.onpointermove = e => { if (s.drag) { const d = e.clientX - s.drag[0]; s.ry += d * .6; s.vy = d * .6; s.drag = [e.clientX, e.clientY]; s.n = 0; } else if (e.pointerType === 'mouse') { const r = el.getBoundingClientRect(); s.tx = (e.clientX - r.left) / r.width - .5; s.ty = (e.clientY - r.top) / r.height - .5; } };
    const go = t => { if (T !== s || !b.isConnected) return; const d = Math.min(3, (t - (s.t || t)) / 16.7); s.t = t; s.n += d; s.spin *= Math.pow(.925, d); if (!s.drag) { s.vy *= Math.pow(.95, d); const near = Math.round((s.ry - 32) / 360) * 360 + 32 + Math.sin(t / 1700) * 8 + s.tx * 40; s.ry += s.vy * d + (near - s.ry) * Math.min(1, .035 * d) * (Math.abs(s.vy) > 1.2 ? 0 : 1); s.rx += (7 + Math.sin(t / 2300) * 3 - s.ty * 22 - s.rx) * Math.min(1, .07 * d); } put(); traf = requestAnimationFrame(go); }; traf = requestAnimationFrame(go);
  }
  const untome = () => { T = null; cancelAnimationFrame(traf); };
  /* from its place on the shelf to the middle of the page, spinning once */
  function fly(el, from) {
    if (!on || !el) return; const r = el.getBoundingClientRect(); if (T) { T.spin = -360; T.vy = 0; } if (!from || !r.width) { el.animate([{opacity: 0, transform: 'scale(.6)'}, {opacity: 1, transform: 'none'}], {duration: 520, easing: OUT}); return; }
    el.animate([{transform: `translate(${from.left + from.width / 2 - r.left - r.width / 2}px,${from.top + from.height / 2 - r.top - r.height / 2}px) scale(${from.height / r.height})`}, {transform: 'none'}], {duration: 760, easing: OUT});
  }
  function flyBack(el, to) { if (!on || !el) return; const r = el.getBoundingClientRect(); if (!r.width) return; el.animate([{transform: 'none'}, to ? {transform: `translate(${to.left + to.width / 2 - r.left - r.width / 2}px,${to.top + to.height / 2 - r.top - r.height / 2}px) scale(${to.height / r.height})`} : {transform: 'scale(.7)', opacity: 0}], {duration: 260, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards'}); }

  /* runes break away from a point: seals, combos */
  function shatter(el, col) {
    if (!on || !el) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, box = document.createElement('div'); box.className = 'shat'; box.ariaHidden = 'true'; (el.closest('dialog') || document.body).append(box);
    for (let i = 0; i < 34; i++) { const s = document.createElement('i'), a = Math.random() * 6.283, d = 120 + Math.random() * Math.min(innerWidth, 620) * .5; s.className = 'rune'; s.textContent = String.fromCharCode(97 + Math.random() * 26); s.style.cssText = `left:${x}px;top:${y}px;color:${i % 3 ? col : '#fff'};font-size:${14 + Math.random() * 26}px`; box.append(s); s.animate([{transform: 'translate(-50%,-50%) scale(.2)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) rotate(${Math.random() * 300 - 150}deg)`, opacity: 0}], {duration: 700 + Math.random() * 700, easing: OUT, fill: 'both'}); }
    setTimeout(() => box.remove(), 1500);
  }
  return {decode, wall, scan, relist, tomeHTML, tome, untome, fly, flyBack, shatter, get on() { return on; }, set on(v) { on = v; }, get busy() { return !!st; }};
})();

/* runes drift in from the edges and are drawn into the title. The pointer pulls them away */
const Runes = (() => {
  let cn, g, W, H, S = 3, col = '#c9a4ff', P = [], raf = 0, last = 0, mouse = null, seen = true, live = false;
  const spawn = (p = {}) => { const l = Math.random() < .5; return Object.assign(p, {sx: l ? -8 : W + 8, sy: Math.random() * H, tx: W * (.1 + Math.random() * .5), ty: H * (.42 + Math.random() * .24), q: 0, v: .0022 + Math.random() * .004, b: Math.random() * 60 - 40, i: Math.random() * 26 | 0, w: Math.random() < .3, mx: 0, my: 0}); };
  function draw() {
    g.clearRect(0, 0, W, H); for (const p of P) { p.q += p.v; if (p.q >= 1) { spawn(p); continue; } const q = p.q * p.q * (3 - 2 * p.q); let x = p.sx + (p.tx - p.sx) * q, y = p.sy + (p.ty - p.sy) * q - Math.sin(p.q * Math.PI) * p.b;
      const dx = mouse ? mouse[0] - x : 0, dy = mouse ? mouse[1] - y : 0, m = mouse ? Math.max(0, 1 - Math.hypot(dx, dy) / 80) * .75 : 0; p.mx = p.mx * .86 + dx * m * .14; p.my = p.my * .86 + dy * m * .14;
      g.globalAlpha = Math.min(.8, p.q * 5, (1 - p.q) * 3); g.fillStyle = p.w ? '#f2eef8' : col; RUNE[p.i].forEach((r, j) => { for (let k = 0; k < 5; k++) if (r >> (4 - k) & 1) g.fillRect((x + p.mx | 0) + k, (y + p.my | 0) + j, 1, 1); }); } g.globalAlpha = 1;
  }
  const loop = t => { raf = 0; if (!live || !seen || document.hidden || !Motion.on) return; raf = requestAnimationFrame(loop); if (t - last < 30) return; last = t; draw(); }, run = () => { if (!raf && live) raf = requestAnimationFrame(loop); };
  const size = () => { const b = cn.getBoundingClientRect(); if (!b.width) return; W = cn.width = Math.ceil(b.width / S); H = cn.height = Math.ceil(b.height / S); P = Array.from({length: Math.min(44, 16 + W / 12) | 0}, () => { const p = spawn(); p.q = Math.random(); return p; }); draw(); };
  return {init(c) { cn = c; g = c.getContext('2d'); const h = c.parentElement; h.addEventListener('pointermove', e => { const b = cn.getBoundingClientRect(); mouse = [(e.clientX - b.left) / S, (e.clientY - b.top) / S]; }); h.addEventListener('pointerleave', () => mouse = null); new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(c); document.addEventListener('visibilitychange', run); addEventListener('resize', () => live && size()); },
    show(c) { live = !!c; cn.hidden = !live; if (live) { col = c; size(); run(); } }, run};
})();
