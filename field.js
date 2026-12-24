// "Five Weathers": one crowd of lights that obeys a different law of motion for each element.
// Earth settles in layers, fire climbs and twists, air runs in long lines, water rolls in orbits, lightning walks straight and breaks sideways.
// Between two elements both laws act at once, so one weather turns into the next. The seed is fixed: every visit sees the same sky.
const Field = (() => {
  const ORDER = ['earth', 'fire', 'air', 'water', 'lightning'], TAU = 6.2832;
  let cn, g, W = 0, H = 0, P = [], raf = 0, on = false, vis = true, at = 0, want = 0, t = 0, calm = false, last = 0, mx = -1e4, my = 0, seed = 26;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  /* smooth value noise, two octaves */
  const N = Array.from({length: 256}, rnd), v2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), n = (p, q) => N[(p * 57 + q * 131 & 1023) * 7 & 255]; return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - w) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * w; }, noise = (x, y) => v2(x, y) * .68 + v2(x * 2.1 + 9, y * 2.1 + 4) * .32;
  const LAW = [
    (p, x, y) => { const L = 9, k = Math.round((y + (noise(x * 2.2, 3) - .5) * .34) * L) / L - (noise(x * 2.2, 3) - .5) * .34; return [.28 + p.r * .3, (k - y) * 16]; }, // each light looks for its layer and slides along it
    (p, x, y) => { const a = noise(x * 3.4, y * 2.6 + t * .35), b = noise(x * 3.4 + 40, y * 2.6 + t * .35); return [(a - .5) * 5.2 + (.5 - x) * (1 - y) * 1.5, -1.5 - b * 2.3 - p.r]; },
    (p, x, y) => { const a = (noise(x * .9 - t * .05, y * 2.2) - .5) * 2.2; return [3.4 * Math.cos(a) + p.r * 1.6, 2.4 * Math.sin(a)]; },
    (p, x, y) => { const q = x * TAU * 1.35 - t * 1.05 + y * 1.6, d = Math.exp(-Math.max(0, .24 - y) * 7) * (1.15 - y * .55); return [Math.cos(q) * 2 * d + .5, Math.sin(q) * 1.5 * d]; },
    p => { if ((p.k -= 1) < 0) { p.k = 5 + rnd() * 26; p.a = p.a0 + (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .85); if (rnd() < .12) p.a0 = Math.PI / 2 + (rnd() - .5) * .9; } const v = 3.2 + p.r * 5; return [Math.cos(p.a) * v, Math.sin(p.a) * v]; }
  ];
  const born = p => Object.assign(p, {x: rnd(), y: rnd(), r: rnd(), l: rnd() * 260, a: 1.57, a0: 1.57 + (rnd() - .5) * .6, k: rnd() * 20, s: rnd() < .14 ? 1.9 : 1});
  function size() { const b = cn.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); if (!b.width) return; W = cn.width = b.width * d | 0; H = cn.height = b.height * d | 0; cn.d = d; const n = Math.min(1500, W * H / 900 * .9) | 0; seed = 26; P = Array.from({length: n}, () => born({})); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (calm) still(); }
  function step(d) {
    t += d / 60; at += (want - at) * (1 - Math.pow(.93, d)); const i = Math.max(0, Math.min(3, Math.floor(at))), f = Math.max(0, Math.min(1, at - i)), w = f * f * (3 - 2 * f), A = C[i], B = C[i + 1], c = A.map((v, k) => v + (B[k] - v) * w | 0), u = Math.min(W, H) / 1000, lit = i + w > 3.5;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${1 - Math.pow(1 - (lit ? .11 : .055), d)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const paths = [[], [], []];
    for (const p of P) { const [a, b] = w < 1 ? LAW[i](p, p.x, p.y) : [0, 0], [a2, b2] = w > 0 ? LAW[i + 1](p, p.x, p.y) : [0, 0]; let vx = (a + (a2 - a) * w) * u * d, vy = (b + (b2 - b) * w) * u * d; const X = p.x * W, Y = p.y * H, dx = X - mx, dy = Y - my, q = dx * dx + dy * dy, R = 170 * cn.d; if (q < R * R) { const z = (1 - Math.sqrt(q) / R) * 3.2 * u * d, n = Math.sqrt(q) || 1; vx += (dx / n - dy / n) * z; vy += (dy / n + dx / n) * z; }
      const x = X + vx, y = Y + vy; if ((p.l -= d) < 0 || x < -9 || y < -9 || x > W + 9 || y > H + 9) { born(p); if (at > .6 && at < 1.4) p.y = .55 + rnd() * .5; continue; } paths[p.s > 1 ? 2 : p.r > .5 ? 1 : 0].push(X, Y, x, y); p.x = x / W; p.y = y / H; }
    [[.26, 1], [.5, 1.1], [.95, 1.9]].forEach(([o, z], k) => { const L = paths[k]; g.strokeStyle = `rgba(${c},${o})`; g.lineWidth = z * cn.d; g.beginPath(); for (let j = 0; j < L.length; j += 4) { g.moveTo(L[j], L[j + 1]); g.lineTo(L[j + 2], L[j + 3]); } g.stroke(); });
  }
  let C = []; const still = () => { at = want; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) step(1); };
  function loop(n) { raf = 0; if (!on || !vis || document.hidden || !cn.isConnected || calm) return; const d = last ? Math.min(3, (n - last) / 16.67) : 1; last = n; step(d); raf = requestAnimationFrame(loop); }
  const run = () => { last = 0; if (!raf && on && !calm) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', run);
  return {ORDER, start(c, quiet) { cn = c; g = c.getContext('2d'); C = ORDER.map(k => hex(TINT[k])); on = true; calm = quiet; at = want = 0; size(); new ResizeObserver(() => { const b = c.getBoundingClientRect(); if (c === cn && b.width && Math.abs(b.width * c.d - W) > 2 || Math.abs(b.height * c.d - H) > 90) size(); }).observe(c); new IntersectionObserver(e => { if (c !== cn) return; vis = e.at(-1).isIntersecting; run(); }).observe(c);
      c.parentElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = c.getBoundingClientRect(); mx = (e.clientX - b.left) * c.d; my = (e.clientY - b.top) * c.d; }); c.parentElement.addEventListener('pointerleave', () => mx = -1e4); },
    to(v) { want = v; if (calm) still(); }, stop() { on = false; }};
})();
