// Plays the datapack's own animations in 3D: block displays, item displays and particles, read from fx.js.
const Player = (() => {
  let cn, gl, pr, ib, U, ready, raf = 0, A = null, D = null, tick = 0, last = 0, yaw = .6, pit = .3, dist = 8, zoom = 1, parts = [], groups = {}, fired = 0, tmin = 0, drag = null, paused = false, buf, N = 0, idle = 0, man = true, cy = 1.2, touched = 0;
  const MAX = 9000, F = 20, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  const VOX = { // items without a tool icon
    stick: '..........aa\n.........aab\n........aab.\n.......aab..\n......aab...\n.....aab....\n....aab.....\n...aab......\n..aab.......\n.aab........\naab.........\nab..........',
    gem: '............\n.....aa.....\n....aaab....\n...aaaabb...\n..aaaaabbb..\n..aaaaabbb..\n..aaaaabbb..\n...aaaabb...\n...aaaabb...\n....aabb....\n.....ab.....\n............',
    dot: '............\n............\n....aaaa....\n...aaaaab...\n..aaaaaabb..\n..aaaaaabb..\n..aaaaaabb..\n..aaaaabbb..\n...aabbbb...\n....bbbb....\n............\n............',
    star: '.....aa.....\n.....aa.....\n....aaab....\n....aaab....\n.aaaaaaaaab.\naaaaaaaaaabb\n.aaaaaaaabb.\n...aaaabb...\n....aabb....\n....aabb....\n.....ab.....\n.....ab.....',
    sheet: '............\n..aaaaaaaa..\n..aaaaaaab..\n..abbbbbab..\n..aaaaaaab..\n..abbbbaab..\n..aaaaaaab..\n..abbbbbab..\n..aaaaaaab..\n..aaaaaaab..\n..bbbbbbbb..\n............',
    bar: '............\n............\n............\n......aaaa..\n....aaaaaab.\n..aaaaaaabb.\n.aaaaaaabbb.\n.aaaaabbbb..\n.bbabbbbb...\n..bbbb......\n............\n............',
    leaf: '.........aa.\n.......aaab.\n......aaaab.\n.....aaaabb.\n....aaaabb..\n...aaaabbb..\n...aaabbb...\n..aaabbb....\n..aabb......\n..bb........\n.b..........\nb...........'};
  const vox = {};
  function voxels([k, col]) { // an item becomes a slab of small cubes, merged along each row
    const id = k + col; if (vox[id]) return vox[id]; if (k === 'cube') return vox[id] = [[-.25, -.25, -.25, .5, .5, .5, hex(col)]];
    const art = (VOX[k] || ART[k] || VOX.gem).split('\n'), P = {a: col, b: mix(col, -.25), c: mix(col, -.45), w: '#8a5a34', g: mix(col, -.12), s: '#cbbfe0'}, o = [];
    art.forEach((r, y) => { for (let x = 0; x < 12;) { const c = r[x]; let n = 1; if (!c || c === '.') { x++; continue; } while (r[x + n] === c) n++; o.push([x / 12 - .5, .5 - (y + 1) / 12, -.035, n / 12, 1 / 12, .07, hex(P[c] || col)]); x += n; } }); return vox[id] = o;
  }
  /* column-major 4x4 helpers, only what is needed */
  const quat = (q, o = 0) => { let [x, y, z, w] = [q[o], q[o + 1], q[o + 2], q[o + 3]]; const n = Math.hypot(x, y, z, w) || 1; x /= n; y /= n; z /= n; w /= n; return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; };
  const mul3 = (a, b) => { const o = Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const app = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
  const full = x => x.length === 14 ? x : x.length === 10 ? [...x, 0, 0, 0, 1] : [...x, 0, 0, 0, 1, 0, 0, 0, 1];
  function lerp(a, b, t) { const o = a.map((v, i) => v + (b[i] - v) * t); for (const s of [6, 10]) { let d = 0; for (let i = 0; i < 4; i++) d += a[s + i] * b[s + i]; const g = d < 0 ? -1 : 1; for (let i = 0; i < 4; i++) o[s + i] = a[s + i] * (1 - t) + b[s + i] * g * t; } return o; }
  function init() {
    cn = document.createElement('canvas'); cn.className = 'fxc'; cn.tabIndex = 0; cn.setAttribute('role', 'img'); gl = cn.getContext('webgl2', {antialias: true, alpha: false}); if (!gl) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 p;in vec3 n;in vec2 u;in vec3 a;in vec3 b;in vec3 c;in vec3 o;in vec4 k;uniform mat4 V;out vec4 C;out vec2 T;flat out float S;
void main(){vec3 w=a*p.x+b*p.y+c*p.z+o;gl_Position=V*vec4(w,1.);vec3 q=normalize(mat3(normalize(a+1e-6),normalize(b+1e-6),normalize(c+1e-6))*n);float l=.72+.28*q.y+.12*q.x*q.x-.04*q.z;C=vec4(k.rgb*l,abs(k.a));T=u;S=k.a<0.?0.:1.;}`));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float;in vec4 C;in vec2 T;flat in float S;out vec4 O;float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
void main(){float g=S>.5?(h(floor(T*8.))-.5)*.16:0.;O=vec4(C.rgb*(1.+g),C.a);}`)); gl.linkProgram(pr); gl.useProgram(pr); U = gl.getUniformLocation(pr, 'V');
    const v = []; for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) { const f = (i, j) => { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = i; p[(ax + 2) % 3] = j; n[ax] = s ? 1 : -1; v.push(...p, ...n, i, j); }; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) f(i, j); }
    const bind = (n, s, st, o, d) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(l, d); };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); bind('p', 3, 32, 0, 0); bind('n', 3, 32, 12, 0); bind('u', 2, 32, 24, 0);
    ib = gl.createBuffer(); buf = new Float32Array(MAX * 16); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); 'abcok'.split('').forEach((n, i) => bind(n, i === 4 ? 4 : 3, 64, i * 12, 1));
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    cn.onpointerdown = e => { drag = [e.clientX, e.clientY]; cn.setPointerCapture(e.pointerId); touched = 1; }; cn.onpointerup = cn.onpointercancel = () => drag = null;
    cn.onpointermove = e => { if (!drag) return; yaw += (e.clientX - drag[0]) * .009; pit = Math.max(-.1, Math.min(1.5, pit + (e.clientY - drag[1]) * .007)); drag = [e.clientX, e.clientY]; if (paused) draw(0); };
    cn.onkeydown = e => { const k = {ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1]}[e.key]; if (!k) return; e.preventDefault(); touched = 1; yaw += k[0]; pit = Math.max(-.1, Math.min(1.5, pit + k[1])); if (paused) draw(0); };
    document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden && A && !paused && !raf) raf = requestAnimationFrame(loop); });
  }
  const load = () => ready ??= new Promise((ok, no) => { if (window.WIKI_FX) return ok(D = window.WIKI_FX); const s = document.createElement('script'); s.src = Player.src; s.onload = () => ok(D = window.WIKI_FX); s.onerror = () => { ready = null; s.remove(); no(); }; document.head.append(s); });
  function reset() { tick = 0; fired = 0; parts = []; groups = {}; for (const [g, , x] of A.p) groups[g] ??= {a: full(x), b: full(x), s: 0, d: 0}; for (const p of A.p) p.x = full(p[2]); emit(0); }
  function emit(t) { for (const [n, L] of A.q) if (n === t) for (const q of L) burst(q); for (const [n, K] of A.k) if (n === t) for (const [g, d, x] of K) { const G = groups[g]; if (!G) continue; G.a = now(G, t); G.b = full(x); G.s = t; G.d = d; G.on = 1; } }
  const now = (G, t) => G.d <= 0 ? G.b : lerp(G.a, G.b, Math.min(1, (t - G.s) / G.d)), gs = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
  function burst([c, x, y, z, dx, dy, dz, sp, n]) {
    const [h, w] = D.pcol[c], col = hex(h); if (n === 0) { parts.push({p: [x, y, z], v: [dx * sp, dy * sp, dz * sp], c: col, w, l: 14 + Math.random() * 10, m: 24}); return; }
    for (let i = 0; i < Math.min(n, 40) && parts.length < 1500; i++) parts.push({p: [x + gs() * dx, y + gs() * dy, z + gs() * dz], v: [gs() * sp, gs() * sp, gs() * sp], c: col, w, l: 8 + Math.random() * 14, m: 22});
  }
  const box = (m, o, c, a) => { if (N >= MAX) return; const i = N++ * 16; buf.set(m, i); buf[i + 9] = o[0]; buf[i + 10] = o[1]; buf[i + 11] = o[2]; buf[i + 12] = c[0]; buf[i + 13] = c[1]; buf[i + 14] = c[2]; buf[i + 15] = a; };
  const cube = (x, y, z, w, h, d, c, a = 1) => box([w, 0, 0, 0, h, 0, 0, 0, d], [x, y, z], c, a);
  function displays(glass) {
    for (const G of A.p) { const st = groups[G[0]], x = st.on ? now(st, tick) : G.x, L = quat(x, 6), R = quat(x, 10), S = [x[3], x[4], x[5]]; const LS = [L[0] * S[0], L[1] * S[0], L[2] * S[0], L[3] * S[1], L[4] * S[1], L[5] * S[1], L[6] * S[2], L[7] * S[2], L[8] * S[2]], M = mul3(LS, R);
      if (Math.abs(S[0] * S[1] * S[2]) < 1e-5) continue;
      for (const [k, ry = 0, rx = 0] of G[3]) { const a = -ry * Math.PI / 180, b = rx * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), E = [ca, 0, -sa, sa * sb, cb, ca * sb, sa * cb, -sb, ca * cb], W = mul3(E, M), o = app(E, x[0], x[1], x[2]); o[1] += G[1];
        if (k < 0) { if (glass) continue; for (const [vx, vy, vz, w, h, d, c] of voxels(D.items[-1 - k])) { const q = app(W, vx, vy, vz); box([W[0] * w, W[1] * w, W[2] * w, W[3] * h, W[4] * h, W[5] * h, W[6] * d, W[7] * d, W[8] * d], [o[0] + q[0], o[1] + q[1], o[2] + q[2]], c, -1); } continue; }
        let m = D.mats[k], thin = m.endsWith('|'); if (thin) m = m.slice(0, -1); const al = m.length > 7 ? parseInt(m.slice(7), 16) / 255 : 1; if ((al < 1) !== glass) continue; const c = hex(m);
        if (thin) { const q = app(W, .38, 0, .38); box([W[0] * .24, W[1] * .24, W[2] * .24, W[3], W[4], W[5], W[6] * .24, W[7] * .24, W[8] * .24], [o[0] + q[0], o[1] + q[1], o[2] + q[2]], c, al); } else box(W, o, c, al); } }
  }
  function draw(dt) {
    if (!cn.isConnected || !cn.clientWidth) return; const w = Math.round(cn.clientWidth * Math.min(2, devicePixelRatio)), h = Math.round(cn.clientHeight * Math.min(2, devicePixelRatio)); if (cn.width !== w || cn.height !== h) { cn.width = w; cn.height = h; } gl.viewport(0, 0, w, h);
    gl.clearColor(.105, .075, .17, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); N = 0;
    const s = Math.max(6, Math.ceil(dist * .62)); for (let x = -s; x < s; x++) for (let z = -s; z < s; z++) { const r = Math.hypot(x + .5, z + .5) / s; if (r > 1) continue; const f = (1 - r * r) * ((x + z) & 1 ? 1 : .86); cube(x, -1.004, z, .985, 1, .985, [.105 + .15 * f, .075 + .115 * f, .17 + .17 * f], 1); }
    if (man) { const c = [.47, .41, .58], e = [.37, .32, .48]; cube(-.25, 0, -.125, .24, .7, .25, e); cube(.01, 0, -.125, .24, .7, .25, e); cube(-.25, .7, -.125, .5, .7, .25, c); cube(-.49, .72, -.125, .23, .68, .25, e); cube(.26, .72, -.125, .23, .68, .25, e); cube(-.24, 1.41, -.24, .48, .46, .48, [.6, .53, .7]); cube(-.16, 1.62, .22, .1, .08, .03, [.3, .9, .82], -1); cube(.06, 1.62, .22, .1, .08, .03, [.3, .9, .82], -1); }
    displays(false); for (const p of parts) { const q = Math.min(.24, .1 + dist * .006) * Math.min(1, p.l / 8); cube(p.p[0] - q / 2, p.p[1] - q / 2, p.p[2] - q / 2, q, q, q, p.c, -1); } const solid = N; displays(true);
    const as = w / h, f = 1 / Math.tan(.46), D2 = dist * zoom * Math.max(1, .95 / as), cp = Math.cos(pit), ex = Math.sin(yaw) * cp, ey = Math.sin(pit), ez = Math.cos(yaw) * cp, rx = Math.cos(yaw), rz = -Math.sin(yaw), ux = ey * rz, uy = ez * rx - ex * rz, uz = -ey * rx, X = [rx, 0, rz], Y = [-Math.sin(yaw) * ey, cp, -Math.cos(yaw) * ey], Z = [ex, ey, ez], P = [ex * D2, cy + ey * D2, ez * D2], n = .1, r = 200, dot = v => -(v[0] * P[0] + v[1] * P[1] + v[2] * P[2]), V = new Float32Array(16);
    const A3 = (r + n) / (n - r), B3 = 2 * r * n / (n - r); for (let i = 0; i < 3; i++) { V[i * 4] = X[i] * f / as; V[i * 4 + 1] = Y[i] * f; V[i * 4 + 2] = Z[i] * A3; V[i * 4 + 3] = -Z[i]; } V[12] = dot(X) * f / as; V[13] = dot(Y) * f; V[14] = dot(Z) * A3 + B3; V[15] = -dot(Z);
    gl.uniformMatrix4fv(U, false, V); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, N * 16)); gl.depthMask(true); gl.disable(gl.BLEND); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, solid);
    if (N > solid) { gl.enable(gl.BLEND); gl.depthMask(false); const g = N - solid; gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(solid * 16, N * 16)); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, g); gl.depthMask(true); }
  }
  function step(d) { // d in game ticks
    tick += d; for (let t = fired + 1; t <= Math.min(tick, A.e); t++) { emit(t); fired = t; } for (const p of parts) { p.l -= d; const f = Math.pow(.9, d); p.v[0] *= f; p.v[2] *= f; p.v[1] = p.v[1] * f - p.w * .018 * d; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * d; if (p.p[1] < .04 && p.w > 0) p.p[1] = .04; } parts = parts.filter(p => p.l > 0);
    if (tick > A.e + 22) reset();
  }
  function loop(t) { raf = 0; if (!A || paused || !cn.isConnected || document.hidden) return; const d = last ? Math.min(3, (t - last) / 1000 * F) : 0; last = t; if (!drag && !touched) yaw += d * .008; step(d); draw(); Player.onbar?.(Math.min(1, tick / A.e)); raf = requestAnimationFrame(loop); }
  function frame() { let r = 2.2, top = 2; const see = (x, y0, m) => { x = full(x); if (Math.max(Math.abs(x[3]), Math.abs(x[4]), Math.abs(x[5])) < .03) return; const R = Math.hypot(x[0] + x[3] / 2, x[2] + x[5] / 2); r = Math.max(r, Math.min(11, R + .3)); top = Math.max(top, Math.min(12, y0 + x[1] + x[4] / 2)); }; for (const p of A.p) see(p[2], p[1]); for (const [, K] of A.k) for (const k of K) see(k[2], 0); dist = Math.max(5.2, Math.max(r * 1.9, top * 1.45)) + 1; cy = Math.min(top * .42, 4); }
  return {src: 'fx.js', onbar: null, get paused() { return paused; },
    async play(host, id, still) { const me = ++idle; if (!cn) init(); if (!gl) throw new Error('webgl'); await load(); if (me !== idle || !host.isConnected) return; A = D.fx[id]; if (!A) throw new Error('missing'); host.prepend(cn); paused = !!still; man = true; frame(); reset(); last = 0; if (still) { step(0); for (let i = 0; i < A.e * .45; i++) step(1); draw(); Player.onbar?.(.45); } else if (!raf) raf = requestAnimationFrame(loop); },
    toggle() { if (!A) return true; paused = !paused; last = 0; if (!paused && !raf) raf = requestAnimationFrame(loop); return paused; }, seek(q) { if (!A) return; const t = Math.round(q * A.e); reset(); for (let i = 0; i < t; i++) step(1); draw(); }, replay() { reset(); paused = false; last = 0; if (!raf) raf = requestAnimationFrame(loop); },
    person(v) { man = v; if (A) draw(); }, zoom(k) { zoom = Math.max(.35, Math.min(2.2, zoom * k)); if (A) draw(); }, stop() { idle++; A = null; cn?.remove(); }};
})();
