// Plays the datapack's own animations in 3D: block displays, item displays and particles, read from fx.js.
// The blocks are the real ones. The light is a photo studio: a key light with shadows, a rim light in the colour of the section, and a glow.
const Player = (() => {
  /* items are slabs of 12 by 12 cubes, as the game shows them */
  const ART = {
sword:`..........ab
.........aab
........aab.
.......aab..
......aab...
.....aab....
.g..aab.....
.ggaab......
..ggb.......
.w.gg.......
ww..gg......
w...........`,
axe:`....ab......
...aaab.....
..aaaabw....
.aaaabww....
.aaabww.....
..abww......
...ww.......
..ww........
..ww........
.ww.........
.ww.........
ww..........`,
mace:`......bbbb..
.....baaabc.
....bagaaabc
....baaagabc
....baaaaabc
.....baaabc.
.....wbbcc..
....ww......
...ww.......
..ww........
.gg.........
gg..........`,
spear:`..........aa
........aaab
.......aaab.
.......aab..
......gab...
.....wg.....
....ww......
...ww.......
..ww........
.ww.........
ww..........
w...........`,
trident:`......a...aa
......a..aab
.....aa.aab.
......aaab..
.aa..aaab...
..aaaaab..aa
.....gb.aaa.
....gg.ab...
...ww..a....
..ww........
.ww.........
ww..........`,
bow:`...wwww.....
..ww..sww...
......s.ww..
.....s...ww.
....s.....w.
...s......ww
..s.......ww
.s........w.
s........ww.
wwwwwwwwww..
.wwwwww.....
............`,
crossbow:`.wwwaa......
ww..saaa....
w..s..aaa...
w.s..gg.aa..
as..gww..aa.
aassssww..w.
.aa...wgw.w.
..aa...www..
...aa...www.
....aaww.wgg
......ww..gg
............`,
pickaxe:`...aaaaab...
..bbbbaaaab.
.......waaab
......ww.aab
.....ww..aab
....ww...aab
...ww....aab
..ww......b.
.ww.........
ww..........
w...........
............`,
shovel:`........aaa.
.......aaaab
......aaaaab
......aaaab.
.......aab..
......wb....
.....ww.....
....ww......
...ww.......
.gww........
.gg.........
g...........`,
hoe:`...aaaaa....
..aabbaaa...
..ab..waaa..
.....ww.ab..
.....ww.....
....ww......
....ww......
...ww.......
..ww........
..ww........
.ww.........
.ww.........`,
shears:`.a.......a..
.aa.....aa..
.aab...aab..
..aab.aab...
...aabab....
....aab.....
...bgab.....
..gg.gg.....
.gg...gg....
.g.g.g.g....
.gg...gg....
............`,
fishing_rod:`..........ww
.........wws
........ww.s
.......ww..s
......ww...s
.....ww....s
....ww.....s
...ww......s
.gww......gg
.gg......gaa
ww........aa
w...........`,
brush:`.........ww.
........wwww
.......wwww.
......www...
.....ggg....
....gggg....
...aagg.....
..aaaaa.....
.aaaab......
.aaab.......
.aa.........
............`,
shield:`..gggggggg..
.gaaaabbbbg.
.gaaaabbbbg.
.gaaggggbbg.
.gaaggggbbg.
.gaaggggbbg.
.gaaaabbbbg.
.gaaaabbbbg.
..gaaabbbg..
...gaabbg...
....gabg....
.....gg.....`,
helmet:`............
...aaaaaa...
..aaaaaaab..
.aaaaaaaabb.
.aagggggabb.
.aa.....gbb.
.aa......bb.
.aaa....abb.
.aaa....abb.
..aa....bb..
............
............`,
chestplate:`.aa......bb.
aaaa....abbb
aaaaa..aabbb
aaaaaaaaabbb
.aaaaggaabb.
..aaaggaab..
..aaaaaaab..
..aaaaaaab..
..aaaaaaab..
..gggggggg..
...aaaaab...
............`,
leggings:`..gggggggg..
..aaaaaabb..
..aaaaaabb..
..aaaaaabb..
..aaa..abb..
..aaa..abb..
..aaa..abb..
..aaa..abb..
..aaa..abb..
..ggg..ggg..
..aab..abb..
............`,
boots:`............
.aab....aab.
.aab....aab.
.aab....aab.
.ggg....ggg.
.aab....aab.
aaab....aaab
aaaab..aaaab
aaaab..aaaab
bbbbb..bbbbb
............
............`,
elytra:`.a........b.
.aa.gggg.bb.
aaaag..gbbbb
aaaaa..bbbbb
aaaaa..bbbbb
aaaa....bbbb
aaaa....bbbb
aaa......bbb
aaa......bbb
.aa......bb.
..a......b..
............`,
any:`.....aa.....
.....aa.....
....aaaa....
....agga....
.aaaaggaaaa.
aaaggggggaab
.bagggggggb.
..aaggggab..
...agbbga...
..aab..baa..
..ab....ba..
............`};
  let cn, gl, pr, ib, U, ready, raf = 0, A = null, D = null, tick = 0, last = 0, yaw = .6, pit = .3, dist = 8, zoom = 1, parts = [], groups = {}, fired = 0, tmin = 0, drag = null, paused = false, buf, N = 0, idle = 0, man = true, cy = 1.2, touched = 0, O = {}, bg = [.022, .022, .028], tint = [.79, .64, 1], flash = 0, loops = 0, asleep = false, sx = 0, sy = 0, sink = null, vb, W = null, F = null, G0 = null, Z = {d: 8, cy: 1.2, x: 0, z: 0}, clock = 0, U2, p2, ps, USH, zt, zf, post, bare, rt = null, seed = 1;
  const ZS = 1536, rand = () => (seed = seed * 16807 % 2147483647) / 2147483647; // the same animation always looks the same, so the scroll can play it backwards
  const MAX = 12000, TPS = 20, R0 = 24, HERE = {a: 0, c: 1, s: 0, x: 0, z: 0}, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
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
    cn = document.createElement('canvas'); cn.className = 'fxc'; cn.tabIndex = 0; cn.setAttribute('role', 'img'); gl = cn.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance'}); if (!gl) return;
    const VS = `#version 300 es
in vec3 p;in vec3 n;in vec2 u;in vec3 a;in vec3 b;in vec3 c;in vec3 o;in vec4 k;`;
    pr = program(VS + `uniform mat4 V;out vec4 C;out vec2 T;out vec2 D;out vec4 Q;out vec3 R;flat out float S;
void main(){vec3 w=a*p.x+b*p.y+c*p.z+o;gl_Position=V*vec4(w,1.);Q=vec4(w,gl_Position.w);R=mat3(normalize(a+1e-6),normalize(b+1e-6),normalize(c+1e-6))*n;vec3 l=vec3(length(a),length(b),length(c));D=abs(n.x)>.5?l.yz:abs(n.y)>.5?l.zx:l.xy;C=vec4(k.rgb,abs(k.a));T=u;S=k.a<0.?0.:k.a>1.5?2.:1.;}`,
    `#version 300 es
precision highp float;in vec4 C;in vec2 T;in vec2 D;in vec4 Q;in vec3 R;flat in float S;out vec4 O;uniform vec4 B;uniform vec4 L;uniform vec3 E;uniform vec4 A;uniform mat4 H;uniform highp sampler2DShadow Z;uniform float G;
const vec3 K=vec3(.46,.78,.42);
float shade(vec3 w,vec3 n){vec3 q=(H*vec4(w+n*.05,1.)).xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(Z,vec3(q.xy+vec2(i,j)*.0011,q.z-.0016));return s/9.;}
vec3 film(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 al=pow(C.rgb,vec3(2.2)),v=normalize(E-Q.xyz),n=normalize(R),t=pow(L.rgb,vec3(2.2)),c;float glow=0.,al4=C.a;vec3 at=Q.xyz-vec3(A.x,1.2,A.z);
if(S>1.5){n=vec3(0,1,0);float r=length(Q.xz-A.xz),f=A.w,sh=shade(Q.xyz,n),pool=exp(-r*r/(f*f*.9));vec3 h=normalize(v+K);
c=vec3(.0105,.0108,.0135)*(.3+2.4*sh)*pool+t*(.006+.15*L.a)*exp(-r*r/(f*f*.35))*(.45+.55*sh)+vec3(.05)*pow(max(dot(n,h),0.),60.)*sh*pool;c+=pow(B.rgb,vec3(2.2));al4=1.;}
else if(S>.5){float sh=shade(Q.xyz,n),d=max(dot(n,K),0.)*sh,s=pow(max(dot(n,normalize(v+K)),0.),42.)*sh;vec2 e=min(T,1.-T)*D;float m=min(e.x,e.y),w=max(length(fwidth(T*D)),1e-4),g=(1.-smoothstep(.03-w,.03+w,m))*clamp(.05/w,0.,1.);vec3 q=reflect(-v,n);float soft=smoothstep(.25,.95,q.y)*.07+smoothstep(.7,.98,dot(q,normalize(vec3(-.8,.25,.5))))*.16;
vec3 amb=mix(vec3(.13,.12,.15)+t*.1,vec3(.42,.45,.54),n.y*.5+.5);c=al*(amb+vec3(1.,.95,.86)*2.5*d+t*2.6*L.a/(1.+dot(at,at)*.12));c*=1.+g*.3;c+=vec3(.32)*s+vec3(soft)*(.25+al)+t*pow(1.-max(dot(n,v),0.),3.5)*.32+vec3(.025)*g;}
else{c=al*1.55+.02;glow=1.;}
c=mix(pow(B.rgb,vec3(2.2)),c,B.a>0.?exp(-max(0.,Q.w-B.a)*.03):1.);c=pow(film(c),vec3(1./2.2));O=vec4(c,G>.5?al4:glow);}`); U = places(pr, 'VBLEAHZG');
    ps = program(VS + 'uniform mat4 H;void main(){gl_Position=k.a<0.||k.a>1.5?vec4(2.,2.,2.,1.):H*vec4(a*p.x+b*p.y+c*p.z+o,1.);}', '#version 300 es\nprecision lowp float;void main(){}'); USH = places(ps, 'H');
    zt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, zt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, ZS, ZS); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    zf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, zf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, zt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const FULL = '#version 300 es\nout vec2 T;void main(){T=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(T*2.-1.,0.,1.);}', HEAD = '#version 300 es\nprecision highp float;in vec2 T;out vec4 O;uniform sampler2D X;uniform vec4 Y;';
    post = [HEAD + 'void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec4 c=texture(X,T+vec2(float(i&1)-.5,float(i>>1)-.5)*Y.xy*2.);float l=dot(c.rgb,vec3(.3,.59,.11));s+=vec4(c.rgb*(c.a+max(0.,l-.8)*1.6),1.);}O=s*.25;}',
      HEAD + 'void main(){vec4 s=texture(X,T)*.227;s+=(texture(X,T+Y.xy*1.385)+texture(X,T-Y.xy*1.385))*.316;s+=(texture(X,T+Y.xy*3.231)+texture(X,T-Y.xy*3.231))*.0703;O=s;}',
      HEAD + 'uniform sampler2D W;void main(){vec3 c=texture(X,T).rgb,b=texture(W,T).rgb;c=1.-(1.-c)*(1.-min(b*Y.z,1.));vec2 q=T-.5;c*=1.-dot(q,q)*.42;c+=(fract(sin(dot(gl_FragCoord.xy+Y.w,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;O=vec4(c,1.);}'].map(f => { const g = program(FULL, f); return places(g, 'XYW', g); }); bare = gl.createVertexArray();
    const v = []; for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) { const f = (i, j) => { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = i; p[(ax + 2) % 3] = j; n[ax] = s ? 1 : -1; v.push(...p, ...n, i, j); }; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) f(i, j); }
        vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    ib = gl.createBuffer(); buf = new Float32Array(MAX * 16); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); ib.v = vao(ib, 0);
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    cn.onpointerdown = e => { drag = [e.clientX, e.clientY]; cn.setPointerCapture(e.pointerId); touched = 1; }; cn.onpointerup = cn.onpointercancel = () => drag = null;
    cn.onpointermove = e => { if (!drag) return; yaw += (e.clientX - drag[0]) * .009; pit = Math.max(-.1, Math.min(1.5, pit + (e.clientY - drag[1]) * .007)); drag = [e.clientX, e.clientY]; if (paused) draw(0); };
    cn.onkeydown = e => { const k = {ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1]}[e.key]; if (!k) return; e.preventDefault(); touched = 1; yaw += k[0]; pit = Math.max(-.1, Math.min(1.5, pit + k[1])); if (paused) draw(0); };
    document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden && A && !paused && !raf) raf = requestAnimationFrame(loop); });
  }
  function vao(b, first) { // the cube, once for each box in buffer b from box number `first` on
    const o = gl.createVertexArray(), at = (n, s, st, of, d) => { const l = 'pnuabcok'.indexOf(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, st, of); gl.vertexAttribDivisor(l, d); };
    gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, vb); at('p', 3, 32, 0, 0); at('n', 3, 32, 12, 0); at('u', 2, 32, 24, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); 'abcok'.split('').forEach((n, i) => at(n, i === 4 ? 4 : 3, 64, first * 64 + i * 12, 1)); gl.bindVertexArray(null); return o;
  }
  function program(v, f) { const g = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(g, x); } 'pnuabcok'.split('').forEach((n, i) => gl.bindAttribLocation(g, i, n)); gl.linkProgram(g); return g; }
  /* asking a program for anything waits until it is compiled. So the questions are left for the first time it draws, and the graphics card works meanwhile */
  function places(g, names, o = {}) { let ok = false; for (const n of names) Object.defineProperty(o, n, {configurable: true, get() { if (!ok && !gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error('shader ' + gl.getProgramInfoLog(g)); ok = true; const v = gl.getUniformLocation(g, n); Object.defineProperty(o, n, {value: v}); return v; }}); return o; }
  /* what is drawn goes first to `ms` (smooth edges), then to a picture `A`, and the glow is made in two small ones */
  function targets(w, h) {
    if (rt?.w === w && rt.h === h) return rt; if (rt) { rt.f.forEach(f => gl.deleteFramebuffer(f)); rt.t.forEach(t => gl.deleteTexture(t)); rt.r.forEach(r => gl.deleteRenderbuffer(r)); }
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2), rb = f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); return r; }, fb = () => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); return f; };
    const r = [rb(gl.RGBA8), rb(gl.DEPTH_COMPONENT24)], f = [fb()], t = []; gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r[0]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r[1]);
    for (const [x, y] of [[w, h], [bw, bh], [bw, bh]]) { const q = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, x, y); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); t.push(q); f.push(fb()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q, 0); }
    return rt = {w, h, bw, bh, f, t, r};
  }
  function finish(w, h) { // smooth edges, then the glow of everything that shines, then the screen
    const {f, t, bw, bh} = rt; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f[0]); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f[1]); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(bare); gl.activeTexture(gl.TEXTURE0);
    const pass = (g, from, to, x, y) => { gl.useProgram(g); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(g.X, 0); gl.uniform4f(g.Y, x, y, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }; gl.viewport(0, 0, bw, bh); pass(post[0], t[0], f[2], 1 / w, 1 / h); for (const k of [1, 2.4, 4.6]) { pass(post[1], t[1], f[3], k / bw, 0); pass(post[1], t[2], f[2], 0, k / bh); }
    gl.viewport(0, 0, w, h); const g = post[2]; gl.useProgram(g); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, t[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t[1]); gl.uniform1i(g.X, 0); gl.uniform1i(g.W, 1); gl.uniform4f(g.Y, 0, 0, 1.15, clock % 7); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.DEPTH_TEST);
  }
  const load = () => ready ??= new Promise((ok, no) => { if (window.WIKI_FX) return ok(D = window.WIKI_FX); const s = document.createElement('script'); s.src = Player.src; s.onload = () => ok(D = window.WIKI_FX); s.onerror = () => { ready = null; s.remove(); no(); }; document.head.append(s); });
  function reset() { seed = 7; tick = 0; flash = 0; fired = 0; parts = []; groups = {}; for (const [g, , x] of A.p) groups[g] ??= {a: full(x), b: full(x), s: 0, d: 0}; for (const p of A.p) p.x = full(p[2]); emit(0); }
  function emit(t) { for (const [n, L] of A.q) if (n === t) { let c = 0; for (const q of L) { burst(q); c += q[8] || 1; } flash = Math.min(1, flash + c / 60); if (t || !loops) Player.onburst?.(c, loops); } for (const [n, K] of A.k) if (n === t) for (const [g, d, x] of K) { const G = groups[g]; if (!G) continue; G.a = now(G, t); G.b = full(x); G.s = t; G.d = d; G.on = 1; } }
  const now = (G, t) => G.d <= 0 ? G.b : lerp(G.a, G.b, Math.min(1, (t - G.s) / G.d)), gs = () => (rand() + rand() + rand() - 1.5) * 1.15;
  function burst([c, x, y, z, dx, dy, dz, sp, n]) {
    if (G0) { [x, y, z] = world(G0, x, y, z); if (!n) { const v = dx; dx = G0.c * v + G0.s * dz; dz = -G0.s * v + G0.c * dz; } }
    const [h, w] = D.pcol[c], col = hex(h); if (n === 0) { parts.push({p: [x, y, z], v: [dx * sp, dy * sp, dz * sp], c: col, w, l: 14 + rand() * 10, m: 24}); return; }
    for (let i = 0; i < Math.min(n, 40) && parts.length < 1500; i++) parts.push({p: [x + gs() * dx, y + gs() * dy, z + gs() * dz], v: [gs() * sp, gs() * sp, gs() * sp], c: col, w, l: 8 + rand() * 14, m: 22});
  }
  const box = (m, o, c, a) => { if (sink) { sink.push(...m, ...o, ...c, a); return; } if (N >= MAX) return; const i = N++ * 16; buf.set(m, i); buf[i + 9] = o[0]; buf[i + 10] = o[1]; buf[i + 11] = o[2]; buf[i + 12] = c[0]; buf[i + 13] = c[1]; buf[i + 14] = c[2]; buf[i + 15] = a; };
  const cube = (x, y, z, w, h, d, c, a = 1) => box([w, 0, 0, 0, h, 0, 0, 0, d], [x, y, z], c, a);
  const matrix = x => { const L = quat(x, 6), R = quat(x, 10), S = [x[3], x[4], x[5]]; return Math.abs(S[0] * S[1] * S[2]) < 1e-5 ? null : mul3([L[0] * S[0], L[1] * S[0], L[2] * S[0], L[3] * S[1], L[4] * S[1], L[5] * S[1], L[6] * S[2], L[7] * S[2], L[8] * S[2]], R); };
  /* one display: k its block or item, M its matrix, x its translation, turned by ry and rx, standing at `at` of the place g. sh: only this part of the cube */
  function piece(k, M, x, ry, rx, at, g, glass, sh, lit) {
    const a = g.a - ry * Math.PI / 180, b = rx * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), E = [ca, 0, -sa, sa * sb, cb, ca * sb, sa * cb, -sb, ca * cb], W = mul3(E, M), o = app(E, x[0], x[1], x[2]);
    o[0] += g.x + g.c * at[0] + g.s * at[2]; o[1] += at[1]; o[2] += g.z - g.s * at[0] + g.c * at[2];
    const part = (f, c, al) => { const q = app(W, f[0], f[1], f[2]); box([W[0] * f[3], W[1] * f[3], W[2] * f[3], W[3] * f[4], W[4] * f[4], W[5] * f[4], W[6] * f[5], W[7] * f[5], W[8] * f[5]], [o[0] + q[0], o[1] + q[1], o[2] + q[2]], c, al); };
    if (k < 0) { if (!glass) for (const v of voxels(D.items[-1 - k])) part(v, v[6], 1); return; }
    let m = D.mats[k]; const thin = m.endsWith('|'); if (thin) m = m.slice(0, -1); const al = m.length > 7 ? parseInt(m.slice(7), 16) / 255 : 1; if ((al < 1) !== glass) return; let c = hex(m); if (lit) c = c.map(v => Math.min(1, v * 1.25 + .06)); const AL = lit && !glass ? -1 : al;
    if (sh || thin) part(sh || [.38, 0, .38, .24, 1, .24], c, AL); else box(W, o, c, AL);
  }
  function displays(glass) { for (const G of A.p) { const st = groups[G[0]], x = st.on ? now(st, tick) : G.x, M = matrix(x); if (M) for (const [k, ry = 0, rx = 0] of G[3]) piece(k, M, x, ry, rx, [0, G[1], 0], G0 || HERE, glass); } }

  /* ---------- the plaza: the stands of the NPCs, as the datapack builds them, in a ring around the stage ---------- */
  const place = t => ({t, a: t + Math.PI, c: -Math.cos(t), s: -Math.sin(t), x: Math.sin(t) * R0, z: Math.cos(t) * R0}); // t: where on the ring. It looks at the middle
  const world = (g, x, y, z) => [g.x + g.c * x + g.s * z, y, g.z - g.s * x + g.c * z];
  const GLYPH = {A: '0E111F11111111', B: '1E111E1111111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F101C1010101F', F: '1F101C10101010', G: '0F10131111110E', H: '11111F11111111', I: '0E04040404040E', K: '11121C12111111', L: '1010101010101F', M: '111B1511111111', N: '11191513111111', O: '0E11111111110E', P: '1E111E10101010', R: '1E111E11111111', S: '0F100E0101110E', T: '1F040404040404', U: '1111111111110E', W: '11111111151B11', Y: '110A0404040404'};
  function letters(g, [x, y, z, ry, tx, ty, tz, size, col, words]) { // a sign, in the 5 by 7 letters of the game
    const u = .025 * size, c = hex(col), w = [...words].reduce((n, l) => n + (l === ' ' ? 4 : 6), -1), a = -ry * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), b = g.a + a; let X = -w / 2;
    for (const l of words) { const G = GLYPH[l]; if (G) for (let j = 0; j < 7; j++) { const v = parseInt(G.substr(j * 2, 2), 16); for (let i = 0; i < 5;) { let n = 0; while (i + n < 5 && v >> 4 - i - n & 1) n++; if (n) { const px = tx + (X + i) * u, py = y + ty + (8 - j) * u, o = world(g, x + C * px + S * tz, py, z - S * px + C * tz); box([Math.cos(b) * n * u, 0, -Math.sin(b) * n * u, 0, u, 0, Math.sin(b) * .02, 0, Math.cos(b) * .02], o, c, -1); } i += n || 1; } } X += l === ' ' ? 4 : 6; }
  }
  function plaza(w) {
    const data = [], pts = [], n = w.stands.length; W = {S: []};
    w.stands.forEach((s, i) => {
      const g = place(i * 2 * Math.PI / n), S = {id: s.id, g, i, live: [], n: s.n, q: s.q, r: [], top: 3}; W.S.push(S);
      for (const glass of [false, true]) { const st = data.length / 16; sink = data;
        for (const q of s.p) { const [k, x, y, z, f, ry = 0, rx = 0, tag = 0, sh = 0, gl0 = 0] = q, X = q.X ??= full(f), M = q.M ??= matrix(X); if (!M) continue; const part = sh ? w.shapes[sh - 1] : 0;
          if (tag || s.id === 'wintertrader') { if (!glass) S.live.push({k, M, X, ry, rx, at: [x, y, z], tag, part, lit: gl0}); } else piece(k, M, X, ry, rx, [x, y, z], g, glass, part, gl0);
          if (!glass) { S.top = Math.max(S.top, y + X[1] + X[4]); if (gl0) { const e = mul3(quat([0, Math.sin(-ry * Math.PI / 360), 0, Math.cos(-ry * Math.PI / 360)]), M), c = app(e, .5, .5, .5), t = app(quat([0, Math.sin(-ry * Math.PI / 360), 0, Math.cos(-ry * Math.PI / 360)]), X[0], X[1], X[2]); pts.push(...world(g, x + t[0] + c[0], y + t[1] + c[1], z + t[2] + c[2]), gl0[0], gl0[1], gl0[2], 2.2 * gl0[3] ** .5 + .6); } } }
        if (!glass) for (const t of s.t || []) letters(g, t); sink = null; S.r.push([st, data.length / 16 - st]); }
    });
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); for (const S of W.S) S.v = S.r.map(([f, c]) => [c && vao(b, f), c]);
    const rnd = (a, z) => a + Math.random() * (z - a); // stars on a dome (size below 0) and motes that rise from the floor (size above 10)
    for (let i = 0; i < 420; i++) { const t = rnd(0, 6.283), e = Math.asin(rnd(-.12, .98)), v = rnd(.25, 1), k = i % 5; pts.push(Math.sin(t) * Math.cos(e) * 110, Math.sin(e) * 110, Math.cos(t) * Math.cos(e) * 110, v * (k ? .85 : .62), v * (k ? .8 : .95), v, i % 23 ? -rnd(1, 2.4) : -3.6); }
    for (let i = 0; i < 150; i++) { const t = rnd(0, 6.283), r = rnd(3, 30); pts.push(Math.sin(t) * r, rnd(0, 12), Math.cos(t) * r, .5, .4, .62, 10 + rnd(.16, .42)); }
    p2 = program(`#version 300 es
in vec3 p;in vec4 c;uniform mat4 V;uniform vec4 K;uniform vec3 T;out vec4 C;
void main(){float id=float(gl_VertexID),t=K.x;vec3 q=p;C=vec4(c.rgb,1.);if(c.a<0.){gl_Position=V*vec4(q+T,1.);gl_PointSize=-c.a*K.z;C.a=.72+.28*sin(t*.06+id*1.7);C.rgb*=C.a;C.a=0.;return;}
float s=c.a;if(s>10.){s-=10.;q.y=mod(q.y+t*(.012+.008*fract(id*.37)),12.);q.x+=sin(t*.02+id)*.5;C.rgb*=min(1.,min(q.y,12.-q.y));}else C.rgb*=.42+.07*sin(t*.35+id*2.1)*sin(t*.13+id);
gl_Position=V*vec4(q,1.);float w=gl_Position.w;C.rgb*=exp(-max(0.,w-K.w)*.022);gl_PointSize=min(c.a>10.?22.*K.z:420.,s*K.y/w);gl_Position.z-=.35;}`,
    `#version 300 es
precision mediump float;in vec4 C;out vec4 O;void main(){float d=length(gl_PointCoord-.5)*2.,a=C.a>0.?max(0.,1.-d):1.;O=vec4(C.rgb*a*a,a*a*.35);}`); U2 = places(p2, 'VKT');
    W.pv = gl.createVertexArray(); W.pn = pts.length / 7; gl.bindVertexArray(W.pv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    for (const [u, c, o] of [['p', 3, 0], ['c', 4, 12]]) { const l = gl.getAttribLocation(p2, u); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 28, o); } gl.bindVertexArray(null);
  }
  const VIEW = {courier: [13.5, 3.1, .3], 'relic-seeker': [12, 1.9, -.3], sages: [16, 2.3, .25], riftkeeper: [16, 3.6, -.24], 'bounty-master': [11, 2.2, .3], wintertrader: [7, 1.4, .4]};
  const YAW = [0, 1.2, -1.5, 3, -3], wave = p => Math.sin(clock * Math.PI * 2 / 120 + p);
  function moving(S, glass) { // the pieces that turn, float or swing, at the pace of ee:sd/ph
    for (const p of S.live) { if (S.id === 'wintertrader' && F?.S === S && tick > 44) continue; const t = p.tag, ry = p.ry + (YAW[t] || 0) * clock, up = t === 1 || t === 5 ? wave(0) * .3 : t === 4 || t === 6 ? -wave(0) * .3 : 0, sw = t === 7 ? wave(0) * 11 : t === 8 ? -wave(0) * 11 : 0; piece(p.k, p.M, p.X, ry, p.rx + sw, [p.at[0], p.at[1] + up, p.at[2]], S.g, glass, p.part, p.lit); }
  }
  function person(S, [x, y, z, yw, robe, apron, hat], i) { // a villager, 16 pixels to a block
    const u = .0586, at = world(S.g, x, y, z), frozen = S.id === 'wintertrader' && !(F?.S === S && tick > 44), t = clock * .05 + i * 2.1, a0 = S.g.a - yw * Math.PI / 180, R = hex(robe), P = hex(apron), H = hat && hex(hat), K = [.74, .54, .44], dk = c => c.map(v => v * .78), br = frozen ? 0 : Math.sin(t * 1.6) * .25;
    const f = (a, b, c, w, h, d, col, turn = 0) => { const q = a0 + turn, C = Math.cos(q), s = Math.sin(q); box([C * w * u, 0, -s * w * u, 0, h * u, 0, s * d * u, 0, C * d * u], [at[0] + (C * a + s * c) * u, at[1] + b * u, at[2] + (-s * a + C * c) * u], col, 1); };
    f(-4, 0, -2, 3.8, 6, 4, dk(P)); f(.2, 0, -2, 3.8, 6, 4, dk(P)); f(-4.3, 4, -3.3, 8.6, 20, 6.6, R); f(-3, 4.4, 3.3, 6, 13, .3, P); f(-8, 14 + br, -1.5, 16, 6.500, 4.5, dk(R)); f(-6, 13.5 + br, 2.6, 12, 4.500, 3.6, R); f(-3.6, 14.2 + br, 5.6, 7.2, 3, .8, dk(K));
    const n = frozen ? 0 : Math.sin(t * .37) * .55 * (Math.sin(t * .21) > -.2), h = 24 + br; f(-4, h, -4, 8, 10, 8, K, n); f(-1, h - 1, 4, 2, 4, 2, dk(K), n); f(-3, h + 5.6, 4, 6, 1, .25, [.24, .15, .1], n); f(-3, h + 4, 4, 2, 1.500, .2, [.95, .95, .95], n); f(1, h + 4, 4, 2, 1.500, .2, [.95, .95, .95], n); f(-2, h + 4, 4.1, 1, 1.500, .2, [.12, .45, .2], n); f(1, h + 4, 4.1, 1, 1.500, .2, [.12, .45, .2], n);
    if (H) { f(-4.500, h + 7, -4.500, 9, 3.600, 9, H, n); if (S.id === 'wintertrader') f(-4.500, h - .5, -4.500, 9, 8, 5, dk(H), n); else f(-5.500, h + 7, -5.500, 11, 1, 11, dk(H), n); }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, near = a => Math.atan2(Math.sin(a), Math.cos(a));
  function camera(d) { // in the plaza the camera never jumps: it glides between animations, and flies from stand to stand
    if (!F) { const k = Z.cut ? 1 : 1 - Math.pow(.93, d); Z.cut = 0; Z.d += (dist - Z.d) * k; Z.cy += (cy - Z.cy) * k; Z.x += -Z.x * k; Z.z += -Z.z * k; return; }
    F.k = Math.min(1, F.k + d / 34); const e = ease(F.k), hop = Math.sin(e * Math.PI) * F.far, t = F.t + near(F.S.g.t - F.t) * e, r = F.r + (R0 - F.r) * e - hop * 5; Z.x = Math.sin(t) * r; Z.z = Math.cos(t) * r; Z.d = F.d + (F.D - F.d) * e + hop * 5; Z.cy = F.cy + (F.C - F.cy) * e + hop;
    if (!drag && !touched) { F.sw += F.k < 1 ? 0 : d; yaw = F.yaw + near(F.S.g.t + Math.PI + F.off - F.yaw) * e + Math.sin(F.sw * .011) * .42; pit = F.pit + (.17 - F.pit) * e; }
  }
  function ortho(cx, cz, R) { // the key light looks at the stage from K
    const k = [.46, .78, .42], n = Math.hypot(...k), z = k.map(v => v / n), x = [z[2], 0, -z[0]].map((v, i, a) => v / Math.hypot(...a)), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], c = [cx, R * .28, cz], d = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2], F = R * 2.2;
    return new Float32Array([x[0] / R, y[0] / R, -z[0] / F, 0, x[1] / R, y[1] / R, -z[1] / F, 0, x[2] / R, y[2] / R, -z[2] / F, 0, -d(x) / R, -d(y) / R, d(z) / F, 1]);
  }
  function draw(dt, fw, fh) {
    if (!fw && (!cn.isConnected || !cn.clientWidth)) return; const w = fw || Math.round(cn.clientWidth * dpr()), h = fh || Math.round(cn.clientHeight * dpr()); if (cn.width !== w || cn.height !== h) { cn.width = w; cn.height = h; } targets(w, h);
    const P2 = O.world && W, as = w / h, f = 1 / Math.tan(.46), D2 = (P2 ? Z.d : dist) * zoom * Math.max(1, .95 / as), cp = Math.cos(pit), ex = Math.sin(yaw) * cp, ey = Math.sin(pit), ez = Math.cos(yaw) * cp, rx = Math.cos(yaw), rz = -Math.sin(yaw), ux = P2 ? Z.x : 0, uz = P2 ? Z.z : 0, my = P2 ? Z.cy : cy;
    N = 0; /* stands between the camera and the stage are left out */
    const seen = P2 ? W.S.filter(S => S === F?.S || ((S.g.x - ux) * ex + (S.g.z - uz) * ez) / cp < D2 * cp - (F ? 2 : 9)) : [];
    box([240, 0, 0, 0, 1, 0, 0, 0, 240], [ux - 120, -1.004, uz - 120], bg, 2);
    if (man) { const c = [.62, .6, .66], e = [.5, .48, .55]; cube(-.25, 0, -.125, .24, .7, .25, e); cube(.01, 0, -.125, .24, .7, .25, e); cube(-.25, .7, -.125, .5, .7, .25, c); cube(-.49, .72, -.125, .23, .68, .25, e); cube(.26, .72, -.125, .23, .68, .25, e); cube(-.24, 1.41, -.24, .48, .46, .48, [.76, .73, .8]); cube(-.16, 1.62, .22, .1, .08, .03, tint, -1); cube(.06, 1.62, .22, .1, .08, .03, tint, -1); }
    displays(false); for (const S of seen) { moving(S, false); S.n.forEach((p, i) => person(S, p, i)); }
    for (const p of parts) { const q = Math.min(.2, .085 + (P2 ? Z.d : dist) * .005) * Math.min(1, p.l / 8); cube(p.p[0] - q / 2, p.p[1] - q / 2, p.p[2] - q / 2, q, q, q, p.c, -1); } const solid = N; displays(true); for (const S of seen) moving(S, true);
    const X = [rx, 0, rz], Y = [-Math.sin(yaw) * ey, cp, -Math.cos(yaw) * ey], Zz = [ex, ey, ez], P = [ux + ex * D2, my + ey * D2, uz + ez * D2], n = .1, r = 200, dot = v => -(v[0] * P[0] + v[1] * P[1] + v[2] * P[2]), V = new Float32Array(16);
    const A3 = (r + n) / (n - r), B3 = 2 * r * n / (n - r); for (let i = 0; i < 3; i++) { V[i * 4] = X[i] * f / as; V[i * 4 + 1] = Y[i] * f; V[i * 4 + 2] = Zz[i] * A3; V[i * 4 + 3] = -Zz[i]; } V[12] = dot(X) * f / as; V[13] = dot(Y) * f; V[14] = dot(Zz) * A3 + B3; V[15] = -dot(Zz);
    for (const i of [0, 4, 8, 12]) { V[i] += sx * V[i + 3]; V[i + 1] += sy * V[i + 3]; }
    const many = (v, c) => { if (c) { gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, c); } }; gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, N * 16)); const fill = (a, b) => { gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(a * 16, b * 16)); };
    const H = ortho(ux, uz, P2 ? (F ? Math.max(9, Z.d * .9) : 19) : Math.max(5, dist * .95)); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, zf); gl.viewport(0, 0, ZS, ZS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(USH.H, false, H); many(ib.v, solid); for (const S of seen) many(...S.v[0]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.f[0]); gl.viewport(0, 0, w, h); gl.clearColor(...bg, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr); gl.uniform4f(U.B, ...bg, P2 ? D2 + 5 : 0); gl.uniform4f(U.L, ...tint, flash); gl.uniform3f(U.E, ...P); gl.uniform4f(U.A, ux, 0, uz, P2 ? 26 : dist * 1.25); gl.uniformMatrix4fv(U.H, false, H); gl.uniformMatrix4fv(U.V, false, V); gl.uniform1f(U.G, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, zt); gl.uniform1i(U.Z, 0);
    many(ib.v, solid); for (const S of seen) many(...S.v[0]);
    if (N > solid || P2) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(U.G, 1); for (const S of seen) many(...S.v[1]); if (N > solid) { fill(solid, N); many(ib.v, N - solid); }
      if (P2) { gl.useProgram(p2); gl.blendFunc(gl.ONE, gl.ONE); gl.uniformMatrix4fv(U2.V, false, V); gl.uniform4f(U2.K, clock, h * f / 2, w / Math.max(1, cn.clientWidth || w), D2 + 5); gl.uniform3f(U2.T, ux, 0, uz); gl.bindVertexArray(W.pv); gl.drawArrays(gl.POINTS, 0, W.pn); }
      gl.depthMask(true); }
    finish(w, h);
    if (P2 && O.signs && !fw) O.signs(W.S.map(S => { const p = [S.g.x, Math.min(S.top, 7) + .9, S.g.z], v = i => V[i] * p[0] + V[i + 4] * p[1] + V[i + 8] * p[2] + V[i + 12], q = v(3); return [S.id, (v(0) / q + 1) / 2, (1 - v(1) / q) / 2, seen.includes(S) && q > 1]; }));
  }
  function step(d) { // d in game ticks
    tick += d; clock += d; if (O.world) { camera(d); if (F?.S.q && (F.n += d) > 4) { F.n = 0; const g = G0; G0 = F.S.g; F.S.q.forEach(burst); G0 = g; } } flash *= Math.pow(.9, d); for (let t = fired + 1; t <= Math.min(tick, A.e); t++) { emit(t); fired = t; } for (const p of parts) { p.l -= d; const f = Math.pow(.9, d); p.v[0] *= f; p.v[2] *= f; p.v[1] = p.v[1] * f - p.w * .018 * d; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * d; if (p.p[1] < .04 && p.w > 0) p.p[1] = .04; } parts = parts.filter(p => p.l > 0);
    if (tick > A.e + 22) { loops++; reset(); Player.onend?.(loops); }
  }
  let sharp = 1, late = 0; const dpr = () => Math.min(2, devicePixelRatio) * sharp; // a slow device draws fewer pixels, so it stays smooth
  function loop(t) { raf = 0; if (!A || paused || asleep || !cn.isConnected || document.hidden) return; if (last) { late = t - last > 26 ? late + 1 : Math.max(0, late - 2); if (late > 40 && sharp > .5) { sharp -= .2; late = 0; } } const d = last ? Math.min(3, (t - last) / 1000 * TPS) : 0; last = t; if (!drag && !touched) { if (!F) yaw += d * (O.world ? .0045 : .008); } step(d); draw(); Player.onbar?.(Math.min(1, tick / A.e)); raf = requestAnimationFrame(loop); }
  function frame() { let r = 2.2, top = 2; const see = (x, y0, m) => { x = full(x); if (Math.max(Math.abs(x[3]), Math.abs(x[4]), Math.abs(x[5])) < .03) return; const R = Math.hypot(x[0] + x[3] / 2, x[2] + x[5] / 2); r = Math.max(r, Math.min(11, R + .3)); top = Math.max(top, Math.min(12, y0 + x[1] + x[4] / 2)); }; for (const p of A.p) see(p[2], p[1]); for (const [, K] of A.k) for (const k of K) see(k[2], 0); dist = Math.max(5.2, Math.max(r * 1.9, top * 1.45)) + 1; cy = Math.min(top * .42, 4); }
  return {src: 'fx.js', onbar: null, onend: null, onburst: null, get paused() { return paused; },
    async play(host, id, o = {}) { // o: still, hero (drag sideways only, so a phone can still scroll), tint, shift
      const me = ++idle; if (!cn) init(); if (!gl) throw new Error('webgl'); const small = window.WIKI_HERO?.fx[id] && window.WIKI_HERO; if (!small) await load(); if (me !== idle || !host.isConnected) return; D = small || window.WIKI_FX; A = D.fx[id]; if (!A) throw new Error('missing');
      F = G0 = null; const was = cn.isConnected && O.world && host.contains(cn); O = o; if (o.world && D.world) { if (!W) plaza(D.world); } else O.world = 0; tint = hex(o.tint || '#c9a4ff'); [sx, sy] = o.shift || [0, 0]; loops = 0; touched = 0; zoom = o.hero ? .8 : 1; asleep = false; if (!o.hero) { yaw = .6; pit = .3; } cn.style.touchAction = o.hero ? 'pan-y' : 'none'; cn.setAttribute('aria-label', o.label || 'Animation in 3D'); cn.tabIndex = o.hero ? -1 : 0;
      host.prepend(cn); paused = !!o.still; man = true; frame(); if (O.world && !was) { Z = {d: dist, cy, x: 0, z: 0, cut: 1}; const S = W.S.find(x => x.id === o.world); if (S) yaw = S.g.t + Math.PI + .3; pit = .24; } reset(); last = 0; if (paused) { step(0); for (let i = 0; i < A.e * .45; i++) step(1); draw(); Player.onbar?.(.45); } else { if (o.hero) for (let i = 0; i < A.e * (O.world ? .06 : .3); i++) step(1); if (!raf) raf = requestAnimationFrame(loop); } },
    /* one stand from close by. From another stand, the camera flies there */
    async place(host, id, o = {}) {
      const me = ++idle; if (!cn) init(); if (!gl) throw new Error('webgl'); D = window.WIKI_HERO; if (!D?.world) throw new Error('missing'); if (!W) plaza(D.world); const S = W.S.find(x => x.id === id); if (!S || me !== idle) return; const fly = F && cn.isConnected && host.contains(cn), old = F;
      O = {...o, world: id, hero: 1}; tint = hex(o.tint || '#c9a4ff'); [sx, sy] = o.shift || [0, 0]; loops = 0; touched = 0; zoom = 1; asleep = false; man = false; paused = !!o.still; const V = VIEW[id] || [13, 2.5, 0];
      F = {S, k: fly ? 0 : 1, sw: 0, n: 0, D: V[0], C: V[1], off: V[2], t: fly ? Math.atan2(Z.x, Z.z) : S.g.t, r: fly ? Math.hypot(Z.x, Z.z) : R0, d: fly ? Z.d : V[0], cy: fly ? Z.cy : V[1], yaw: fly ? yaw : S.g.t + Math.PI + V[2], pit: fly ? pit : .17}; F.far = fly ? Math.min(1, Math.abs(near(S.g.t - F.t))) : 0; if (paused) F.k = 1;
      const w = id === 'wintertrader' && D.fx.fz_wt, L = 45; A = w ? {e: w.e + 60, p: w.p.map(p => p.slice(0, 4)), k: w.k.map(([n, k]) => [n + L, k]), q: w.q.map(([n, q]) => [n + L, q])} : {e: 1e9, p: [], k: [], q: []}; G0 = w ? S.g : null; if (w) A.p.forEach(p => p[2] = p[2].map((v, i) => i > 2 && i < 6 ? 0 : v));
      cn.style.touchAction = 'pan-y'; cn.setAttribute('aria-label', o.label || 'Stand in 3D'); cn.tabIndex = -1; host.prepend(cn); reset(); last = 0; if (paused) { step(0); draw(); } else if (!raf) raf = requestAnimationFrame(loop); },
    /* the scroll moves the animation: q from 0 to 1, forwards or backwards */
    scrub(q, turn = 0) { if (!A || !cn.isConnected) return; const t = q * (A.e + 8); if (t < tick - .01) reset(); while (tick < t - .01) step(Math.min(1, t - tick)); if (!drag) yaw = .55 + turn; draw(); },
    /* a photo of one stand, for the front page */
    /* gets the graphics card started before anything is shown */
    warm() { if (cn) return; init(); const w = window.WIKI_HERO; if (gl && w?.world && !W) { const was = D; D = w; plaza(w.world); D = was; } },
    snap(id, to) { if (!cn) init(); const w = window.WIKI_HERO; if (!gl || !w?.world) return; const keep = [D, F, Z, A, G0, O, tint, sx, sy, zoom, man, yaw, pit, parts, tick, flash, touched]; D = w; if (!W) plaza(w.world); const S = W.S.find(x => x.id === id), v = VIEW[id] || [13, 2.5, 0]; if (S) { O = {world: id}; [sx, sy, zoom, man, parts, tick, flash, touched] = [0, -.04, 1.08, false, [], 0, 0, 0]; A = {e: 1e9, p: [], k: [], q: []}; G0 = null; Z = {...Z}; F = {S, k: 1, sw: 0, n: 0, D: v[0], C: v[1], off: v[2], t: S.g.t, r: R0, d: v[0], cy: v[1], yaw: 0, pit: .17, far: 0}; camera(0); draw(0, to.width, to.height); to.getContext('2d').drawImage(cn, 0, 0); }
      [D, F, Z, A, G0, O, tint, sx, sy, zoom, man, yaw, pit, parts, tick, flash, touched] = keep; },
    shift(x, y) { sx = x; sy = y; if (A && paused) draw(); }, sleep(v) { asleep = v; last = 0; if (!v && A && !paused && !raf) raf = requestAnimationFrame(loop); }, get held() { return !!drag; },
    toggle() { if (!A) return true; paused = !paused; last = 0; if (!paused && !raf) raf = requestAnimationFrame(loop); return paused; }, seek(q) { if (!A) return; const t = Math.round(q * A.e); reset(); for (let i = 0; i < t; i++) step(1); draw(); }, replay() { reset(); paused = false; last = 0; if (!raf) raf = requestAnimationFrame(loop); },
    person(v) { man = v; if (A) draw(); }, zoom(k) { zoom = Math.max(.35, Math.min(2.2, zoom * k)); if (A) draw(); }, stop() { idle++; A = F = G0 = null; Player.onend = Player.onburst = Player.onbar = null; cn?.remove(); }};
})();
