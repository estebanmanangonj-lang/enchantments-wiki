// The 3D objects of the wiki, drawn with Three.js: the book of the front page and of every enchantment, and the metal items of the planner.
// Studio() is one renderer. It moves to whichever box asks for it: s.show(host, {film}|{tome}|{item}).
const Studio = (() => {
  const T = () => window.THREE; let wait, src = 'three.min.js';
  const load = () => wait ??= new Promise((ok, no) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = () => { wait = null; s.remove(); no(new Error('three')); }; document.head.append(s); });
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t);
  /* the value of a track [[moment, value], ...] at moment p */
  const at = (p, L) => { if (p <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (p <= L[i][0]) return lerp(L[i - 1][1], L[i][1], soft((p - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L.at(-1)[1]; };
  const W = 3, H = 4.1, TH = .34; // one half of the book: width, height and thickness

  /* letters that never existed, as strokes on a 4 by 6 grid */
  const RUNES = ['0,0 0,6 M0,3 4,3', '4,0 0,0 0,6 M4,6 4,6', '0,0 4,0 4,6 M2,3 2,3', '2,0 2,6 M0,2 4,2', '0,0 0,6 4,6 M4,2 4,2', '0,0 4,6 M4,0 3,1.5', '0,6 2,0 4,6', '0,0 4,0 M2,0 2,6 M4,4 4,4', '4,0 0,3 4,6', '0,0 0,4 4,4 4,0 M2,6 2,6', '0,6 0,2 4,2 4,6 M2,0 2,0', '0,0 2,3 4,0 M2,3 2,6', '0,1 4,1 M0,5 4,5 M2,3 2,3', '4,0 4,6 0,6 0,3'];
  function rune(g, i, x, y, s) { g.beginPath(); for (const run of RUNES[i % RUNES.length].split(' M')) run.split(' ').forEach((q, k) => { const [a, b] = q.split(',').map(Number); k ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s); if (!k) g.lineTo(x + a * s + .01, y + b * s); }); g.stroke(); }
  const canvas = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), {width: w, height: h}); f(c.getContext('2d'), w, h); return c; };
  const rng = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s, ((s ^ s >>> 14) >>> 0) / 4294967296);

  function make() {
    const X = T(); let r; try { r = new X.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'}); } catch { return null; }
    r.debug.checkShaderErrors = false; r.outputEncoding = X.sRGBEncoding; r.toneMapping = X.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; const cn = r.domElement; cn.className = 'studio'; cn.setAttribute('aria-hidden', 'true');
    const scene = new X.Scene(), cam = new X.PerspectiveCamera(26, 1, .1, 100), root = new X.Group(); scene.add(root);

    /* the light of a photo studio: two tall softboxes, one from above and a faint one behind */
    { const e = new X.Scene(), box = (w, h, x, y, z, v, c = '#ffffff') => { const m = new X.Mesh(new X.PlaneGeometry(w, h), new X.MeshBasicMaterial({color: new X.Color(c).multiplyScalar(v), side: X.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new X.Mesh(new X.SphereGeometry(30, 16, 12), new X.MeshBasicMaterial({color: '#07070a', side: X.BackSide}))); box(3, 16, -11, 3, 8, 11); box(1.2, 14, -6.5, 1, 12, 7); box(3, 12, 12, 1, 4, 6, '#dfe6ff'); box(1, 10, 8, 2, 11, 5); box(16, 3, 0, 13, 3, 6, '#fff1dc'); box(18, 1.5, 0, -11, 6, 1.6, '#cfc4ff'); box(8, 8, 3, 4, -13, 3, '#b9a8ff'); box(9, 4, 2, 7, 14, 1.4, '#ffe9cf');
      const p = new X.PMREMGenerator(r); scene.environment = p.fromScene(e, .025).texture; p.dispose(); }
    const key = new X.DirectionalLight('#fff3e0', 1.5); key.position.set(-4, 6, 8); scene.add(key); const rim = new X.DirectionalLight('#cbbcff', 1.2); rim.position.set(6, 2, -5); scene.add(rim);

    /* ---- surfaces ---- */
    const tex = (c, srgb) => { const t = new X.CanvasTexture(c); if (srgb) t.encoding = X.sRGBEncoding; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; };
    const grain = tex(canvas(512, 512, (g, w, h) => { // leather: small cells pressed into the surface
      const R = rng(7), N = 1500, P = Array.from({length: N}, () => [R() * w, R() * h]), G = {}, S = 24, id = g.createImageData(w, h), hgt = new Float32Array(w * h); P.forEach(p => (G[(p[0] / S | 0) + ',' + (p[1] / S | 0)] ??= []).push(p)); const n = Math.ceil(w / S);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 1e9, b = 1e9; const i = x / S | 0, j = y / S | 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const I = (i + u + n) % n, J = (j + v + n) % n; for (const p of G[I + ',' + J] || []) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, w - dx); dy = Math.min(dy, h - dy); const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } } hgt[y * w + x] = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) / 5); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (X, Y) => hgt[((Y + h) % h) * w + (X + w) % w], k = (y * w + x) * 4, dx = (q(x - 1, y) - q(x + 1, y)) * .9, dy = (q(x, y - 1) - q(x, y + 1)) * .9, l = Math.hypot(dx, dy, 1); id.data[k] = (dx / l * .5 + .5) * 255; id.data[k + 1] = (dy / l * .5 + .5) * 255; id.data[k + 2] = (1 / l * .5 + .5) * 255; id.data[k + 3] = 255; }
      g.putImageData(id, 0, 0); })); grain.wrapS = grain.wrapT = X.RepeatWrapping; grain.repeat.set(.95, .95); // the boards use their size in units as their UV
    const leaves = tex(canvas(64, 1024, (g, w, h) => { const R = rng(3); for (let y = 0; y < h; y++) { const v = 178 + R() * 77 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, w, 1); } }));
    const paper = (mark, seed) => { // one printed page, and the part of it that glows
      const draw = glow => canvas(640, 880, (g, w, h) => { const R = rng(seed + 11); g.fillStyle = glow ? '#000' : '#d9cdb6'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
        if (!glow) { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#6d5f4a88'); q.addColorStop(.16, '#6d5f4a00'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
        g.strokeStyle = glow ? '#fff' : '#4a2fa8'; const top = mark ? 560 : 110; g.lineWidth = 3.2; for (let y = top; y < h - 110; y += 44) { const end = w - 90 - (R() < .25 ? R() * 200 : 0); for (let x = 90; x < end; x += R() < .16 ? 44 : 27) rune(g, R() * 14 | 0, x, y, 3.7); }
        if (mark) { g.fillStyle = glow ? '#fff' : '#3d2596'; g.font = '300 330px Geist, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mark, w / 2, 320); g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2 - 70, 500); g.lineTo(w / 2 + 70, 500); g.stroke(); } });
      return {map: tex(draw(0), 1), glow: tex(draw(1), 1)}; };
    const col = c => new X.Color(c);
    const M = {leather: new X.MeshPhysicalMaterial({color: '#08070b', roughness: .5, specularIntensity: .5, normalMap: grain, normalScale: new X.Vector2(.42, .42), clearcoat: .12, clearcoatRoughness: .4, envMapIntensity: .42}),
      metal: new X.MeshStandardMaterial({color: '#f0cf9f', metalness: 1, roughness: .26, envMapIntensity: 1.15}), steel: new X.MeshStandardMaterial({color: '#d9dce3', metalness: 1, roughness: .24, envMapIntensity: 1.3}), grip: new X.MeshPhysicalMaterial({color: '#0d0c10', roughness: .55, envMapIntensity: .5, clearcoat: .3, clearcoatRoughness: .4, normalMap: grain, normalScale: new X.Vector2(.25, .25)}),
      gem: new X.MeshPhysicalMaterial({color: '#a78bfa', roughness: .3, metalness: .55, clearcoat: .6, envMapIntensity: .55, emissive: '#a78bfa', emissiveIntensity: .22}), gilt: new X.MeshStandardMaterial({color: '#cf9f62', metalness: .9, roughness: .42, bumpMap: leaves, bumpScale: .012, map: leaves}), inner: new X.MeshStandardMaterial({color: '#2a2338', roughness: .9})};

    /* ---- shapes ---- */
    const cut = d => { const S = []; let c; for (const [, k, a] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) { const v = a.trim().split(/[\s,]+/).filter(Boolean).map((n, i) => i % 2 ? 12 - n : n - 12); if (k === 'M') S.push(c = new X.Path()), c.moveTo(...v); else if (k === 'L') c.lineTo(...v); else if (k === 'C') c.bezierCurveTo(...v); else if (k === 'Q') c.quadraticCurveTo(...v); } const s = new X.Shape(); s.curves = S[0].curves; s.currentPoint = S[0].currentPoint; s.holes = S.slice(1); return s; };
    const rect = (w, h, q) => { const s = new X.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
    const push = (shape, depth, bevel, curve = 10) => new X.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: curve});
    const forms = {};
    function form(k, flat) { // an item or an emblem in metal, centred, about 2 units tall
      return forms[k + flat] ??= (() => { const g = new X.Group(); for (const [m, d] of GLYPH[k] || GLYPH.any) { const z = flat ? .5 : m === 'h' ? 1.1 : m === 'g' ? 1.7 : 1.05, b = flat ? .5 : m === 'm' ? {sword: 1.5, spear: 1.2, trident: .5}[k] || .55 : .3, geo = new X.ExtrudeGeometry(cut(d), {depth: z, bevelEnabled: true, bevelSize: b, bevelThickness: flat ? .75 : .42, bevelOffset: -b, bevelSegments: flat ? 2 : 4, curveSegments: 14}); geo.translate(0, 0, -z / 2); const o = new X.Mesh(geo, flat ? M.metal : m === 'h' ? M.grip : m === 'g' ? M.gem : M.steel); if (flat && m === 'h') o.scale.z = .6; g.add(o); } g.scale.setScalar(1 / 12); const w = new X.Group(); w.add(g); return w; })();
    }

    /* ---- the book ---- */
    const book = new X.Group(), halves = [], leafs = []; let emblem, emblemOf = '';
    const board = push(rect(W + .12, H + .16, .1), .035, .022); board.translate(W / 2 + .03, 0, -TH - .075);
    const border = rect(W - .34, H - .3, .1); border.holes = [rect(W - .42, H - .38, .08)]; const inlay = push(border, .012, .008);
    const corner = (() => { const s = new X.Shape(); s.moveTo(-.02, -.02); s.lineTo(.62, -.02); s.quadraticCurveTo(.56, .1, .44, .14); s.quadraticCurveTo(.2, .2, .14, .44); s.quadraticCurveTo(.1, .56, -.02, .62); return push(s, .03, .016, 12); })();
    const deco = new X.Group(); { const f = new X.Mesh(inlay, M.metal); f.position.z = .005; deco.add(f); for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const c = new X.Mesh(corner, M.metal); c.scale.set(sx, sy, 1); c.position.set(-sx * (W + .13) / 2, -sy * (H + .17) / 2, -.005); deco.add(c); } }
    for (const s of [1, -1]) { // 1: the right half, with the back cover. -1: the left half, with the front cover
      const h = new X.Group(), g = board.clone(); if (s < 0) g.scale(-1, 1, 1); const m = new X.Mesh(g, M.leather); if (s < 0) { const i = g.index; if (i) { const a = i.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; } else for (const n of ['position', 'normal', 'uv']) { const a = g.attributes[n], z = a.itemSize, b = a.array; for (let k = 0; k < a.count; k += 3) for (let j = 0; j < z; j++) [b[k * z + j], b[(k + 1) * z + j]] = [b[(k + 1) * z + j], b[k * z + j]]; } } h.add(m);
      const d = s < 0 ? deco : deco.clone(); d.position.set(s * (W / 2 + .03), 0, -TH - .096); d.rotation.y = Math.PI; h.add(d);
      const pg = new X.BoxGeometry(1, H - .06, 1, 28, 1, 1), P = paper(s > 0 ? '' : '', s + 5); const face = new X.MeshStandardMaterial({map: P.map, roughness: .9, envMapIntensity: .3, emissive: '#ffffff', emissiveMap: P.glow, emissiveIntensity: 0, side: X.DoubleSide}); const gilt = M.gilt.clone(); gilt.side = X.DoubleSide; const pages = new X.Mesh(pg, [gilt, gilt, gilt, gilt, face, M.inner]); h.add(pages);
      halves.push({s, h, pages, face, base: pg.attributes.position.array.slice()}); book.add(h); }
    const arc = (R, t) => { const s = new X.Shape(), n = 18; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; s[i ? 'lineTo' : 'moveTo'](-Math.cos(a) * R, -Math.sin(a) * R * .55); } for (let i = n; i >= 0; i--) { const a = Math.PI * i / n; s.lineTo(-Math.cos(a) * (R - t), -Math.sin(a) * (R - t) * .55); } return s; };
    const spine = new X.Group(); { const g = push(arc(TH + .1, .06), H + .12, .012, 4); g.rotateX(Math.PI / 2); g.translate(0, (H + .12) / 2, 0); const L = M.leather.clone(); L.side = X.DoubleSide; M.spine = L; spine.add(new X.Mesh(g, L));
      const b = push(arc(TH + .125, .05), .05, .012, 4); b.rotateX(Math.PI / 2); const bm = M.metal.clone(); bm.side = X.DoubleSide; for (const y of [1.62, .86, -.8, -1.56]) { const m = new X.Mesh(b, bm); m.position.y = y; spine.add(m); } } book.add(spine);

    /* the leaves that turn. Each one is a strip that keeps its width while it bends */
    const SEG = 26, PW = W - .1, MARKS = ['I', 'II', 'III', 'IV', 'V'], blank = paper('', 21);
    for (let i = 0; i < 6; i++) { const g = new X.PlaneGeometry(PW, H - .1, SEG, 1), P = paper(MARKS[i] || '', 30 + i), mk = (q, side) => new X.MeshStandardMaterial({map: q.map, roughness: .9, envMapIntensity: .3, emissive: '#ffffff', emissiveMap: q.glow, emissiveIntensity: 0, side}); const a = mk(P, X.FrontSide), b = mk(blank, X.BackSide), o = new X.Group(); o.add(new X.Mesh(g, a), new X.Mesh(g, b)); book.add(o); leafs.push({o, g, a, b, t: 0}); }
    function bend(l, i, t, close) { // t: 0 lies on the right, 1 lies on the left. close: how far the covers are shut, in radians
      const p = l.g.attributes.position, lift = Math.sin(Math.PI * t), base = close + (Math.PI - 2 * close) * soft(t); let x = 0, z = -.012 - .02 * (1 - lift); const d = PW / SEG, stack = (t < .5 ? leafs.length - i : i) * .004;
      for (let k = 0; k <= SEG; k++) { const u = k / SEG, a = base - lift * 1.05 * Math.sin(u * 1.9) * (1 - close / 1.6) + (1 - close / 1.6) * (.42 * Math.exp(-u * 9)) * (t < .5 ? 1 : -1) * (1 - lift); if (k) { x += Math.cos(a) * d; z += Math.sin(a) * d; } for (const row of [0, 1]) { p.setX(row * (SEG + 1) + k, x); p.setZ(row * (SEG + 1) + k, z + stack); } } p.needsUpdate = true; l.g.computeVertexNormals();
    }
    let was = -1;
    function open(o) { // 0 shut, 1 flat on the table
      const a = (1 - o) * Math.PI / 2, sa = Math.sin(a), s = TH * (1 - sa); if (Math.abs(o - was) > 1e-4) { was = o;
        for (const q of halves) { q.h.rotation.y = -q.s * a; q.h.position.x = q.s * s; const p = q.pages.geometry.attributes.position, b = q.base; for (let i = 0; i < p.count; i++) { const u = b[i * 3] + .5, v = q.s > 0 ? u : 1 - u; p.setX(i, q.s * lerp(-s + .004, W - .06, v)); p.setZ(i, b[i * 3 + 2] > 0 ? -.004 - o * .02 - o * .2 * Math.exp(-v * 16) : -TH); } p.needsUpdate = true; q.pages.geometry.computeVertexNormals(); }
        spine.position.z = -TH * Math.cos(a) - .02; spine.scale.z = .12 + .88 * sa; }
      return a;
    }
    /* light that comes out of the pages */
    const dot = tex(canvas(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#ffffffff'); q.addColorStop(.2, '#ffffff88'); q.addColorStop(.5, '#ffffff22'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, w, w); }), 1);
    const halo = new X.Sprite(new X.SpriteMaterial({map: dot, color: '#a78bfa', blending: X.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0})); halo.scale.set(9, 7, 1); halo.position.z = .4; book.add(halo);
    const glow = new X.PointLight('#b79cff', 0, 9, 1.6); glow.position.set(0, 0, 1.1); book.add(glow);
    const dust = RUNES.map((_, i) => { const n = 9, R = rng(100 + i), g = new X.BufferGeometry(), s = Array.from({length: n}, () => ({x: (R() - .5) * W * 1.7, y: (R() - .5) * H * .85, v: .05 + R() * .08, q: R(), w: R() * 6.28, k: .3 + R() * .9})); g.setAttribute('position', new X.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new X.BufferAttribute(new Float32Array(n * 3), 3));
      const m = new X.PointsMaterial({size: .3, map: tex(canvas(96, 96, g => { g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 6; g.shadowColor = '#fff'; g.shadowBlur = 9; rune(g, i, 28, 18, 10); }), 1), vertexColors: true, transparent: true, blending: X.AdditiveBlending, depthWrite: false}); const o = new X.Points(g, m); o.frustumCulled = false; book.add(o); return {o, g, s}; });
    let dye = [1, 1, 1];
    function runes(t, amount) { for (const {o, g, s} of dust) { o.visible = amount > .01; if (!o.visible) continue; const p = g.attributes.position, c = g.attributes.color; s.forEach((k, i) => { const q = (k.q + t * k.v) % 1, f = Math.sin(q * Math.PI) ** 1.2 * amount, r = 1 + q * .5; p.setXYZ(i, k.x * r + Math.sin(t * .6 + k.w) * .16, k.y * r + Math.cos(t * .5 + k.w) * .12 + q * .5, .1 + q * 4.4 * k.k); c.setXYZ(i, dye[0] * f, dye[1] * f, dye[2] * f); }); p.needsUpdate = c.needsUpdate = true; } }
    function paint(c, k) { // the colour of the light and the shape on the cover
      const q = col(c); M.gem.color.copy(q); M.leather.color.copy(mode === 'tome' ? q.clone().multiplyScalar(.1) : col('#08070b')); M.spine.color.copy(M.leather.color); M.gem.emissive.copy(q); halo.material.color.copy(q); glow.color.copy(q).lerp(col('#ffffff'), .35); const w = q.clone().lerp(col('#ffffff'), .45); dye = [q.r * 1.7, q.g * 1.7, q.b * 1.7]; for (const l of [...halves.map(h => h.face), ...leafs.flatMap(l => [l.a, l.b])]) l.emissive.copy(q);
      if (k && emblemOf !== k) { emblem?.removeFromParent(); emblem = form(k, 'flat').clone(); emblem.scale.multiplyScalar(.78); emblem.position.z = .02; deco.add(emblem); emblemOf = k; }
    }
    root.add(book); let item = null;

    /* ---- what is on screen ---- */
    let host = null, mode = '', raf = 0, last = 0, clock = 0, prog = 0, goal = 0, live = true, vis = true, calm = false, sharp = 1, late = 0, seen = null, px = 0, py = 0, tx = 0, ty = 0, drag = null, ry = 0, vy = 0, rx = 0, pop = 0;
    const size = () => { if (!host) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const d = Math.min(2, devicePixelRatio || 1) * sharp; r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(() => { size(); if (host && (!raf || calm)) frame(0); });
    function film(p, t) { // the front page. p goes from 0 to 1 as the page scrolls
      const tall = cam.aspect < 1, k = tall ? .5 + Math.max(0, cam.aspect - .46) * .4 : Math.min(1, cam.aspect / 1.5), o = at(p, [[.34, 0], [.5, 1]]), a = open(o), turn = at(p, [[.5, 0], [.84, 4]]);
      book.rotation.set(at(p, [[0, .2], [.22, .06], [.36, .1], [.5, -.5], [.84, -.42], [1, 0]]) + (calm ? 0 : Math.sin(t * .7) * .018) + ty * .06 * (1 - o * .5), at(p, [[0, Math.PI / 2 + .42], [.2, Math.PI / 2 - 1.02], [.34, Math.PI / 2 - .2], [.5, 0]]) + (calm ? 0 : Math.sin(t * .5) * .05 * (1 - o)) + tx * .16 * (1 - o * .6), at(p, [[0, -.13], [.2, .1], [.36, 0]]));
      const side = tall ? 0 : at(p, [[0, 0], [.2, 1.25], [.32, 1.25], [.46, 0]]); book.position.set(0, 0, 0); const c = new X.Vector3(0, 0, W / 2 * (1 - o)).applyEuler(book.rotation); book.position.copy(c).multiplyScalar(-1); book.position.x += side; book.position.y += (tall ? at(p, [[0, -.95 - Math.min(.3, Math.max(0, cam.aspect - .46) * 2.5)], [.2, 1.05], [.36, .8], [.5, .5]]) : at(p, [[0, -1.55], [.2, 0], [.36, 0], [.5, .22]])) + (calm ? 0 : Math.sin(t * .9) * .04);
      cam.position.set(0, 0, at(p, [[0, 11.6], [.2, 8.4], [.36, 11.4], [.5, 13], [.84, 12.2], [1, 3.4]]) / k * (tall ? at(p, [[.36, 1], [.5, 1.32], [.84, 1.32], [1, 1]]) : 1)); cam.lookAt(0, 0, 0);
      leafs.forEach((l, i) => { l.o.visible = o > .02; l.t = clamp(turn - i); if (l.o.visible) bend(l, i, l.t, a); }); const lit = at(p, [[.36, 0], [.54, 1], [.84, 1.15], [1, 2.6]]); for (const m of [...halves.map(h => h.face), ...leafs.flatMap(l => [l.a, l.b])]) m.emissiveIntensity = lit * 1.15; halo.material.opacity = lit * .13; glow.intensity = lit * .4; key.intensity = at(p, [[0, 1.3], [.36, 1.2], [.54, .1]]); rim.intensity = at(p, [[0, 1.2], [.36, 1.2], [.54, .3]]); runes(t, clamp(lit)); M.gilt.emissive.set('#000');
    }
    function tome(t, d) { // one enchantment's book, shut, turning slowly
      open(0); leafs.forEach(l => l.o.visible = false); halo.material.opacity = .1; halo.position.z = 0; glow.intensity = 0; runes(t, 0); key.intensity = 1.6; rim.intensity = 1.2; spin(t, d, .34); book.rotation.set(rx + .07, Math.PI / 2 + ry, -.03); const c = new X.Vector3(0, 0, W / 2).applyEuler(book.rotation); book.position.copy(c).multiplyScalar(-1); book.position.y += calm ? 0 : Math.sin(t * 1.1) * .05; cam.position.set(0, 0, 12.4 / Math.min(1, cam.aspect * 1.12)); cam.lookAt(0, 0, 0);
    }
    function piece(t, d) { key.intensity = 1.7; rim.intensity = 1.2; spin(t, d, -.4); if (!item) return; pop *= Math.pow(.9, d); item.rotation.set(rx + .1, ry, 0); const s = 1.75 * (1 + Math.sin(pop * Math.PI) * .08) * (.75 + .25 * Math.min(1, (t - (item.t0 ?? 0)) * 3)); item.scale.setScalar(s); item.position.y = calm ? 0 : Math.sin(t * 1.2) * .06; M.gem.emissiveIntensity = .22 + pop * 2.4; cam.position.set(0, 0, 11 / Math.min(1, cam.aspect * 1.05)); cam.lookAt(0, 0, 0); }
    function spin(t, d, home) { if (!drag) { ry += vy * d; vy *= Math.pow(.94, d); if (Math.abs(vy) < .012) { const n = Math.round((ry - home) / 6.2832) * 6.2832 + home + (calm ? 0 : Math.sin(t * .55) * .22) + tx * .35; ry += (n - ry) * (1 - Math.pow(.955, d)); } rx += (ty * .16 - rx) * (1 - Math.pow(.92, d)); } }
    function frame(d) { if (!host || !host.clientWidth) return; clock += d / 60; px += (tx - px) * .1; const t = clock; book.visible = mode !== 'item'; if (item) item.visible = mode === 'item'; if (mode === 'film') { prog += (goal - prog) * (calm || !d ? 1 : 1 - Math.pow(.88, d)); film(prog, t); } else if (mode === 'tome') tome(t, d); else piece(t, d); r.render(scene, cam); }
    function loop(n) { raf = 0; if (!host?.isConnected || !live || !vis || document.hidden) return; const d = last ? Math.min(4, (n - last) / 16.67) : 1; if (last) { late = n - last > 27 ? late + 1 : Math.max(0, late - 2); if (late > 34 && sharp > .55) { sharp -= .2; late = 0; size(); } } last = n; frame(d); if (!calm) raf = requestAnimationFrame(loop); }
    const run = () => { last = 0; if (!raf) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; if (vis) run(); }); document.addEventListener('visibilitychange', () => document.hidden || run());
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, {passive: true});
    cn.addEventListener('pointerdown', e => { if (mode === 'film') return; drag = e.clientX; vy = 0; cn.setPointerCapture(e.pointerId); }); cn.addEventListener('pointermove', e => { if (drag === null) return; const q = (e.clientX - drag) * .011; ry += q; vy = q; drag = e.clientX; if (calm) frame(0); }); for (const n of ['pointerup', 'pointercancel']) cn.addEventListener(n, () => drag = null);
    cn.addEventListener('webglcontextlost', e => { e.preventDefault(); host?.classList.remove('has3d'); live = false; }); cn.addEventListener('webglcontextrestored', () => { live = true; host?.classList.add('has3d'); run(); });

    /* every surface is compiled by the graphics card in the background, and the printed pages go up one by one, so nothing stops the scroll later */
    let warmed = false; function warm() { if (warmed) return; warmed = true; const off = [], demo = new X.Group(), g = new X.BoxGeometry(.01, .01, .01); for (const m of [M.grip, M.gem, M.steel, M.metal]) demo.add(new X.Mesh(g, m)); scene.add(demo); scene.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } }); r.compile(scene, cam); book.visible = false; r.compile(demo.parent, cam); book.visible = mode !== 'item'; off.forEach(o => o.visible = false); scene.remove(demo); // twice: without the book its lamp is off, and that is another set of programs
      setTimeout(() => { if (!host || mode !== 'film') return; const p = prog; scene.add(demo); book.visible = false; r.render(scene, cam); scene.remove(demo); book.visible = true; film(.66, clock); r.render(scene, cam); prog = p; frame(0); }, 1200); // each one is used once, unseen, in the same moment as the next real picture
      const T = [...new Set(leafs.flatMap(l => [l.a.map, l.a.emissiveMap, l.b.map, l.b.emissiveMap]).concat(dust.map(d => d.o.material.map)))]; const next = () => { const t = T.shift(); if (!t) return; r.initTexture(t); setTimeout(next, 50); }; setTimeout(next, 120); }

    return {cn, warm, get host() { return host; },
      show(h, o) { if (host !== h) { host?.classList.remove('has3d'); if (host) { ro.unobserve(host); io.unobserve(host); } host = h; h.prepend(cn); ro.observe(h); io.observe(h); vis = true; } calm = !!o.calm; const m = o.film ? 'film' : o.item ? 'item' : 'tome'; if (m !== mode) { mode = m; rx = 0; ry = m === 'item' ? -.4 : .34; }
        cn.style.touchAction = m === 'film' ? 'auto' : 'pan-y'; paint(o.color || '#a78bfa', m === 'item' ? '' : o.glyph || 'any'); if (m === 'item') { const g = form(o.item, ''); if (item !== g) { item?.removeFromParent(); item = g; item.t0 = clock; root.add(g); if (!calm) vy = .1; } } if (o.spin && !calm) vy = .22; size(); if (m === 'film') { goal = o.p || 0; if (o.jump) prog = goal; } frame(0); h.classList.add('has3d'); run(); },
      film(p) { goal = p; if (calm) frame(0); else run(); }, hit() { pop = 1; vy = calm ? 0 : .13; if (calm) frame(0); }, calm(v) { calm = v; run(); }, sleep(v) { live = !v; if (!v) run(); }, off(h) { if (host === h) { h.classList.remove('has3d'); cn.remove(); ro.unobserve(h); io.unobserve(h); host = null; } }};
  }
  const kept = {};
  return {kept, set src(v) { src = v; }, load, /* one for the page and one for the open book */ async get(k) { await load(); const s = kept[k] ||= make(); if (!s) throw new Error('webgl'); return s; }};
})();
