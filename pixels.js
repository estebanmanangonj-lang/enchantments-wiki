const RUNE=[[17,1,1,1,1,1,1],[0,0,16,16,16,16,31],[16,16,16,16,16,16,31],[31,1,1,1,1,0,4],[7,1,1,1,23,0,0],[0,0,5,1,31,1,1],[5,1,7,4,4,4,4],[7,4,4,4,4,4,5],[31,16,16,16,16,0,0],[4,4,7,4,20,0,0],[7,1,1,1,1,1,1],[0,0,28,4,4,4,28],[4,4,28,16,16,16,16],[29,4,4,4,4,0,0],[1,1,1,1,31,0,0],[1,1,1,1,1,1,31],[16,16,21,17,31,0,0],[7,4,4,4,4,0,1],[1,0,16,16,16,16,28],[4,4,5,5,7,0,0],[1,1,31,1,1,0,0],[4,4,4,4,29,16,16],[7,1,7,4,4,4,4],[16,0,4,4,4,4,7],[0,0,1,1,1,1,31],[0,0,28,20,20,20,20]];
// Pixel art: item icons, book covers and the animated scenes. All drawn here, no game textures.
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
const PAL = {a:'#e9f4f5', b:'#9fb9c4', c:'#61798a', w:'#8a5a34', g:'#4be3d2', s:'#cbbfe0'};
const put = (g, a, x, y, pal, s = 1) => a.split('\n').forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { g.fillStyle = pal[c] || '#fff'; g.fillRect(x + i * s, y + j * s, s, s); } }));
const cv = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
const memo = {};
function icon(t, tint) {
  return memo[t + tint] ??= (() => { const c = cv(12, 12); put(c.getContext('2d'), ART[t], 0, 0, tint ? {...PAL, g: tint} : PAL); return c.toDataURL(); })();
}
const mix = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
function cover(t, col) {
  return memo[t + '/' + col] ??= (() => {
    const c = cv(20, 24), g = c.getContext('2d'), R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    R(1, 1, 18, 23, '#0009'); R(0, 0, 18, 22, mix(col, -.62)); R(1, 19, 17, 3, '#e9d5a4'); R(2, 20, 16, 1, '#b99d66');
    R(0, 0, 18, 19, mix(col, -.45)); R(0, 0, 3, 21, mix(col, -.7)); R(1, 0, 1, 19, mix(col, -.25));
    R(3, 0, 15, 1, mix(col, -.1)); R(17, 1, 1, 18, mix(col, -.6));
    for (const [x, y] of [[4, 1], [15, 1], [4, 16], [15, 16]]) R(x, y, 2, 2, mix(col, .35));
    R(4, 3, 13, 13, mix(col, -.68));
    const p = {a: mix(col, .72), b: mix(col, .3), c: mix(col, 0), w: '#a87045', g: mix(col, .12), s: mix(col, .5)};
    put(g, ART[t], 5, 3, p); return c.toDataURL();
  })();
}

/* ---------- scenes ---------- */
const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const TH = {
  library: {sky: ['#0d0815', '#241338'], glow: '#b58cff', p: ['#d9c2ff', '#8df5ea', '#ff9df2']},
  news: {sky: ['#0a1020', '#123f4a'], hills: ['#17424d', '#0c2630'], glow: '#4be3d2', p: ['#8df5ea', '#ffd166', '#ff9df2'], kind: 'rise', o: 'altar'},
  guide: {sky: ['#0f0a1a', '#2a1b3f'], hills: ['#2b1d42', '#1c1230'], glow: '#4be3d2', p: ['#d9c2ff', '#8df5ea'], kind: 'rise', o: 'altar'},
  recipes: {sky: ['#1a0a18', '#4a1838'], hills: ['#38112c', '#210a1b'], glow: '#ff8df0', p: ['#ff9df2', '#8df5ea', '#ffd166'], kind: 'rise', o: 'altar'},
  contracts: {sky: ['#1b1010', '#6d3425'], hills: ['#4a2119', '#2c130f'], glow: '#ffb35c', p: ['#ffcf7a', '#ff8a4c'], kind: 'rise', o: 'camp'},
  earth: {bg: '#1f1a12', sky: ['#17120c', '#4d3c22'], hills: ['#5c4a2c', '#3a2e1b', '#231b10'], glow: '#d8a657', p: ['#d8a657', '#8f7a52'], kind: 'fall', o: 'crystal', c: '#e0b060'},
  fire: {bg: '#240c0a', sky: ['#200808', '#8a2410'], hills: ['#5a160c', '#380d08', '#1c0605'], glow: '#ff6a2b', p: ['#ffb347', '#ff5a1f', '#ffe08a'], kind: 'rise', o: 'volcano', c: '#ff7a45'},
  air: {bg: '#16283a', sky: ['#1d3f63', '#8fc6d9'], hills: ['#6fa6bd', '#47809c', '#275570'], glow: '#ffffff', p: ['#ffffff', '#d5f5ff'], kind: 'side', o: 'isles', c: '#bdeaf5'},
  water: {bg: '#08203a', sky: ['#081a34', '#1c5f8a'], hills: ['#12507a', '#0c3a5e', '#072440'], glow: '#6fd6ff', p: ['#bdf0ff', '#6fd6ff'], kind: 'rain', o: 'sea', c: '#6fd6ff'},
  lightning: {bg: '#1b1a33', sky: ['#121127', '#46407a'], hills: ['#2f2b57', '#1f1c3f', '#121027'], glow: '#ffe95c', p: ['#cfd0ff', '#8e90d8'], kind: 'rain', o: 'bolt', c: '#ffe95c'},
  rift: {bg: '#0c1524', sky: ['#070a16', '#1d2350'], hills: ['#20285c', '#141a3d'], glow: '#2ee6d6', p: ['#2ee6d6', '#b06cff', '#e3fffc'], kind: 'in', o: 'portal'},
  frostmas: {bg: '#0b2136', sky: ['#081629', '#1f5277'], hills: ['#8cc3dd', '#5593b5', '#d9f1fb'], glow: '#8effd8', p: ['#ffffff', '#d9f1fb'], kind: 'snow', o: 'frost'},
  titles: {sky: ['#160d22', '#4a2a55'], hills: ['#3b2147', '#24132e'], glow: '#ffd166', p: ['#ffd166', '#fff3c9'], kind: 'fall', o: 'crown'},
  changelog: {sky: ['#0d0815', '#241338'], glow: '#b58cff', p: ['#d9c2ff'], o: 'none'}
};
const OPENBOOK = `....pp..........pp....
..ppqqpp......ppqqpp..
.pqqqqqqpp..ppqqqqqqp.
cpqllllqqqppqqqllllqpc
cpqqqqqqqqkkqqqqqqqqpc
cpqllllllqkkqllllllqpc
cpqqqqqqqqkkqqqqqqqqpc
cpqlllllqqkkqqlllllqpc
cpqqqqqqqqkkqqqqqqqqpc
ccppqqqqqqkkqqqqqqppcc
.cccppqqqqkkqqqqppccc.
....cccppqkkqppccc....
.......cccccccc.......`;
const Scene = (() => {
  let cn, g, W, H, S, kind, th, base, parts = [], raf = 0, tk = 0, mouse = null, shelves = [], last = 0, open = 0;
  const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x | 0, y | 0, Math.ceil(w), Math.ceil(h)); };
  function light(c, x, y, r, col, a) { const q = c.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, col + a); q.addColorStop(1, col + '00'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
  function altar(c, x, y, s) { // obsidian block, crimson runner, weeping cracks
    R(c, x - 30 * s, y, 60 * s, 7 * s, '#3a2650'); R(c, x - 30 * s, y, 60 * s, 2 * s, '#6a4b8f'); R(c, x - 26 * s, y + 7 * s, 52 * s, 26 * s, '#1e1430'); R(c, x - 26 * s, y + 7 * s, 5 * s, 26 * s, '#2f2049');
    R(c, x - 32 * s, y + 33 * s, 64 * s, 6 * s, '#33224a'); R(c, x - 32 * s, y + 33 * s, 64 * s, 2 * s, '#553a78');
    R(c, x - 9 * s, y, 18 * s, 24 * s, '#a52a3f'); R(c, x - 9 * s, y, 18 * s, 2 * s, '#e0697a'); R(c, x + 6 * s, y + 2 * s, 3 * s, 22 * s, '#741a2c');
    for (let i = 0; i < 6; i++) R(c, x - 9 * s + i * 3 * s, y + 24 * s, 2 * s, 3 * s, '#ffd166'); R(c, x - 2 * s, y + 9 * s, 4 * s, 8 * s, '#ffd166'); R(c, x - 4 * s, y + 11 * s, 8 * s, 4 * s, '#ffd166');
    for (const [a, b, h] of [[-21, 12, 9], [-17, 10, 4], [-14, 18, 10], [14, 11, 12], [19, 16, 7], [23, 9, 5]]) R(c, x + a * s, y + b * s, s, h * s, '#a35cff');
    for (const a of [-27, 24]) R(c, x + a * s, y + s * 2, 4 * s, 4 * s, '#4be3d2');
  }
  function shelf(c, x0, x1, y0, y1, r) {
    R(c, x0, y0, x1 - x0, y1 - y0, '#1a0f14'); const cols = ['#8e2f3f', '#3f6f77', '#7a5a9c', '#b07a3a', '#39507f', '#5d7a45', '#a3553a', '#6b3a6e'];
    for (let y = y0; y < y1; y += 26) {
      for (let x = x0 + 4; x < x1 - 4;) { const w = 3 + (r() * 4 | 0), h = 13 + (r() * 7 | 0), k = cols[r() * 8 | 0]; if (r() < .1) { x += 5; continue; } if (x + w > x1 - 4) break;
        const m = mix(k, -.35); R(c, x, y + 22 - h, w, h, m); R(c, x, y + 22 - h, 1, h, mix(k, -.05)); R(c, x, y + 25 - h, w, 1, '#d9b56a'); shelves.push([x, y + 22 - h / 2]); x += w; }
      R(c, x0, y + 22, x1 - x0, 4, '#4a2f22'); R(c, x0, y + 22, x1 - x0, 1, '#7a5138');
    }
    for (const x of [x0, x1 - 4]) { R(c, x, y0, 4, y1 - y0, '#3b251b'); R(c, x, y0, 1, y1 - y0, '#6b4631'); }
  }
  function library(c) {
    const r = rnd(7), cx = W >> 1, fl = H - 26, top = kind === 'library' ? H * .28 | 0 : 0, half = Math.min(W * .26, 78) | 0;
    R(c, 0, 0, W, H, '#130b1d'); for (let y = 0; y < fl; y += 8) for (let x = (y / 8 % 2) * 8 - 8; x < W; x += 16) R(c, x, y, 15, 7, r() < .25 ? '#1d1229' : '#190f24');
    shelves = []; for (let x = cx - half; x > 0; x -= 92) shelf(c, x - 88, x, top, fl, r); for (let x = cx + half; x < W; x += 92) shelf(c, x, x + 88, top, fl, r);
    if (kind === 'library') { // arched window
      const w = half - 14, y0 = top + 4; for (let i = -w; i <= w; i++) { const h = Math.sqrt(1 - (i / w) ** 2) * 34; R(c, cx + i, y0 + 34 - h, 1, fl - 34 - y0 + h - 18, Math.abs(i) > w - 4 ? '#43305c' : '#1c2a5a'); }
      for (let i = 0; i < 40; i++) { const a = (r() * 2 - 1) * (w - 9), b = y0 + 22 + r() * 60; R(c, cx + a, b, 1, 1, '#cfd8ff'); }
      const mx = cx + w * .42, my = y0 + 34; for (let j = -9; j <= 9; j++) { const q = Math.sqrt(90 - j * j) | 0; R(c, mx - q, my + j, 2 * q, 1, '#f5edc9'); } R(c, mx - 4, my - 3, 3, 3, '#d9cc9b'); R(c, mx + 2, my + 3, 4, 3, '#d9cc9b');
      for (let i = 0; i < 2 * w - 8; i++) { const h = 10 + Math.sin(i * .09) * 6 + Math.sin(i * .31) * 3; R(c, cx - w + 4 + i, fl - 18 - h, 1, h, '#101a3b'); }
      R(c, cx - 1, y0 + 2, 2, fl - 20 - y0, '#43305c'); R(c, cx - w, y0 + 58, 2 * w, 2, '#43305c'); R(c, cx - w - 4, fl - 18, 2 * w + 8, 5, '#5b437c');
    }
    R(c, 0, fl, W, 26, '#2a1a18'); for (let x = -20; x < W; x += 24) R(c, x, fl, 1, 26, '#1d1110'); R(c, 0, fl, W, 1, '#54362c');
    if (kind === 'library') { for (let j = 0; j < 14; j++) R(c, cx - 62 - j, fl + 7 + j, 124 + 2 * j, 1, j === 1 || j === 11 ? '#ffd166' : '#7a1d31'); altar(c, cx, fl - 28, 1);
      for (const x of [cx - 52, cx + 50]) { R(c, x - 3, fl - 2, 9, 3, '#6a4b2a'); R(c, x, fl - 22, 3, 20, '#c9a25a'); R(c, x - 1, fl - 32, 5, 10, '#f3e6c8'); }
      light(c, cx, fl - 62, 90, '#b58cff', '66'); light(c, cx - 51, fl - 36, 46, '#ffb35c', '55'); light(c, cx + 51, fl - 36, 46, '#ffb35c', '55'); }
    const v = c.createLinearGradient(0, 0, 0, H * .45); v.addColorStop(0, '#0d0815f2'); v.addColorStop(1, '#0d081500'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  function land(c) {
    const r = rnd(kind.length * 31 + kind.charCodeAt(0)), n = 7; for (let i = 0; i < n; i++) { c.globalAlpha = 1; const a = th.sky[0], b = th.sky[1], q = i / (n - 1); R(c, 0, H * i / n, W, H / n + 1, '#' + [1, 3, 5].map(k => Math.round(parseInt(a.substr(k, 2), 16) * (1 - q) + parseInt(b.substr(k, 2), 16) * q).toString(16).padStart(2, '0')).join('')); }
    if (!'air fire'.includes(kind)) for (let i = 0; i < W / 5; i++) R(c, r() * W, r() * H * .6, 1, 1, '#ffffff99');
    const cx = W >> 1; light(c, cx, H * .72, W * .4, th.glow, '44');
    if (th.o === 'volcano') for (let y = H * .42 | 0; y < H; y++) { const w = 12 + (y - H * .42) * 1.25; R(c, cx - w, y, 2 * w, 1, '#481009'); R(c, cx - w, y, w * .5, 1, '#6d1b0f'); if (y < H * .75) R(c, cx - 4 + Math.sin(y * .2) * 4, y, 6, 1, y % 3 ? '#ff7a1f' : '#ffd166'); }
    if (th.o === 'frost') { for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) { const y = H * (.2 + k * .06) + Math.sin(x * .03 + k * 2) * 9; c.globalAlpha = .13; R(c, x, y, 1, 20, ['#8effd8', '#6fd6ff', '#c79bff'][k]); } c.globalAlpha = 1; }
    if (th.o === 'isles') for (const [fx, fy, w] of [[.2, .58, 34], [.79, .5, 42], [.5, .74, 26]]) { const x = W * fx, y = H * fy; for (let j = 0; j < w * .6; j++) { const q = w * (1 - (j / (w * .6)) ** 1.6); R(c, x - q, y + j, 2 * q, 1, j < 3 ? '#8fd18a' : j < 6 ? '#8a6b4c' : '#5b5470'); } R(c, x - 2, y - 12, 4, 12, '#6b4631'); R(c, x - 9, y - 22, 18, 11, '#e9b7d8'); }
    (th.hills || []).forEach((col, i, A) => { const o = r() * 9, y0 = H * (.68 + i * .11); for (let x = 0; x < W; x += 2) { const h = Math.sin(x * .021 + o) * 13 + Math.sin(x * .057 + o * 2) * 6; const y = Math.round((y0 + h) / 2) * 2; R(c, x, y, 2, H - y, col); R(c, x, y, 2, 2, mix(col, .22)); } });
    if (th.o === 'frost') { const rr = rnd(5); for (let i = 0; i < W / 17; i++) { const x = rr() * W, y = H * .8 + rr() * H * .16, s = 7 + rr() * 9; for (let j = 0; j < s * 2; j++) R(c, x - (j % 7) * s / 14 - 1 - j * .22, y - s * 2 + j, 2 * ((j % 7) * s / 14 + 1 + j * .22), 1, j % 7 < 2 ? '#e8f8ff' : '#174a55'); }
      const x = cx, y = H * .9 | 0; R(c, x - 14, y - 44, 28, 44, '#8fdcf5'); R(c, x - 14, y - 44, 4, 44, '#d8f7ff'); R(c, x + 10, y - 44, 4, 44, '#5fb4d6'); R(c, x - 6, y - 34, 12, 11, '#c69876'); R(c, x - 8, y - 40, 16, 7, '#a52a3f'); R(c, x - 4, y - 30, 2, 2, '#23446b'); R(c, x + 2, y - 30, 2, 2, '#23446b'); R(c, x - 8, y - 23, 16, 23, '#7a2440'); R(c, x - 6, y - 26, 12, 5, '#f1f8ff'); c.globalAlpha = .38; R(c, x - 14, y - 44, 28, 44, '#a8ecff'); c.globalAlpha = 1; }
    if (th.o === 'crystal') for (const [fx, s] of [[.14, 20], [.24, 32], [.3, 16], [.7, 18], [.78, 36], [.87, 22]]) for (let j = 0; j < s * 2; j++) { const w = Math.min(j * .5, s * .28); R(c, W * fx - w, H - 14 - s * 2 + j, w, 1, '#ffe0a0'); R(c, W * fx, H - 14 - s * 2 + j, w, 1, '#b07c35'); }
    if (th.o === 'altar') altar(c, cx, H - 50, 1);
    if (th.o === 'camp') { const x = cx, y = H - 16; R(c, x - 40, y - 52, 5, 52, '#3a2016'); R(c, x + 35, y - 52, 5, 52, '#3a2016'); R(c, x - 46, y - 50, 92, 34, '#7a4b30'); R(c, x - 46, y - 50, 92, 3, '#a86f49'); for (const [a, b, w, h, k] of [[-40, -44, 18, 22, '#4fc3f7'], [-17, -42, 16, 19, '#c77dff'], [4, -45, 17, 24, '#ffc145'], [25, -42, 15, 18, '#ff4d5e']]) { R(c, x + a, y + b, w, h, '#f1e0ba'); R(c, x + a + w / 2 - 1, y + b, 3, 3, k); for (let q = 6; q < h - 3; q += 4) R(c, x + a + 3, y + b + q, w - 7, 1, '#8a6a4a'); } }
    if (th.o === 'crown') { const x = cx, y = H - 34; R(c, x - 20, y, 40, 10, '#ffd166'); for (const q of [-20, -4, 12]) { R(c, x + q, y - 16, 8, 16, '#ffd166'); R(c, x + q + 2, y - 20, 4, 4, '#ff6b7d'); } for (const q of [-12, 4]) R(c, x + q, y - 6, 8, 6, '#ffd166'); R(c, x - 20, y + 7, 40, 3, '#b8842a'); R(c, x - 20, y - 16, 2, 23, '#fff0b8'); }
    const v = c.createLinearGradient(0, 0, 0, H * .55); v.addColorStop(0, '#080512b8'); v.addColorStop(1, '#08051200'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  const glyph = (x, y, i, col, a, s = 1) => { g.globalAlpha = a; g.fillStyle = col; RUNE[i].forEach((row, j) => { for (let k = 0; k < 5; k++) if (row >> (4 - k) & 1) g.fillRect((x | 0) + k * s, (y | 0) + j * s, s, s); }); g.globalAlpha = 1; };
  const bookY = () => H - 26 - 62 + Math.sin(tk * .035) * 4;
  function spawn(p = {}) {
    const k = th.kind, c = th.p[Math.random() * th.p.length | 0];
    if (kind === 'library') { const s = shelves[Math.random() * shelves.length | 0] || [0, 0]; return Object.assign(p, {x: s[0], y: s[1], sx: s[0], sy: s[1], q: 0, v: .003 + Math.random() * .005, i: Math.random() * 26 | 0, c, b: Math.random() * 50 - 25}); }
    return Object.assign(p, {x: Math.random() * W, y: k === 'rise' ? H + 4 : k === 'side' ? Math.random() * H : -4, v: .3 + Math.random() * .8, c, i: Math.random() * 26 | 0, s: Math.random() < .3 ? 2 : 1, a: Math.random() * 6.3, d: 30 + Math.random() * W * .3});
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (t - last < 32) return; last = t; draw();
  }
  function draw() {
    tk++; g.drawImage(base, 0, 0); const cx = W >> 1;
    if (kind === 'library') {
      open = Math.min(1, open + .035); const fl = H - 26, by = bookY() | 0;
      for (const x of [cx - 51, cx + 51]) { const f = Math.sin(tk * .4 + x) > 0 ? 1 : 0; R(g, x - 1, fl - 39 - f, 3, 6 + f, '#ffb347'); R(g, x, fl - 37, 1, 4, '#fff3c9'); }
      for (let i = 0; i < 3; i++) { const y = (tk * .5 + i * 23) % 24; R(g, cx + [-21, 14, 23][i], fl - 18 + y, 1, 2, '#d3a3ff'); }
      const pal = {p: '#fff4d6', q: '#f1e0ba', l: '#a88bc4', k: '#c9ad78', c: '#a52a3f'}, w = 11, e = 1 - (1 - open) ** 3;
      OPENBOOK.split('\n').forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') R(g, cx + (i - w + .5) * 2 * (.12 + .88 * e) - 1, by + j * 2, 2, 2, pal[ch]); }));
      const f = tk % 150; if (open === 1 && f < 22) { const a = f / 22 * Math.PI, q = Math.cos(a) * 17, h = Math.sin(a) * 9; for (let k = 0; k < 14; k++) R(g, cx + q * k / 14 - 1, by + 7 - h * k / 14, 2, 15, k % 3 ? '#fff4d6' : '#e3cf9f'); }
      for (const p of parts) { p.q += p.v; if (p.q >= 1) { spawn(p); continue; } const q = p.q * p.q * (3 - 2 * p.q); let x = p.sx + (cx - 2 - p.sx) * q, y = p.sy + (by - 2 - p.sy) * q - Math.sin(p.q * Math.PI) * (24 + p.b);
        if (mouse) { const dx = mouse[0] - x, dy = mouse[1] - y, d = Math.hypot(dx, dy); const m = Math.max(0, 1 - d / 75) * .75; p.mx = (p.mx || 0) * .85 + dx * m * .15; p.my = (p.my || 0) * .85 + dy * m * .15; x += p.mx; y += p.my; } else if (p.mx) { p.mx *= .9; p.my *= .9; x += p.mx; y += p.my; }
        glyph(x, y, p.i, p.c, Math.min(1, p.q * 6, (1 - p.q) * 5)); }
      return;
    }
    if (th.o === 'altar') { for (const s of [-1, 1]) { const y = H - 78 + Math.sin(tk * .05 + s) * 4; g.drawImage(cvImg(s), cx + s * 24 - 10, y); } }
    if (th.o === 'portal') { const y = H * .7 | 0; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, rr = 34 + Math.sin(a * 3 + tk * .06) * 2; R(g, cx + Math.cos(a) * rr * .8, y + Math.sin(a) * rr, 5, 5, i % 5 ? '#33265e' : '#6b4fb3'); } for (let i = 0; i < 260; i++) { const q = i / 260, a = q * 26 - tk * .05; R(g, cx + 2 + Math.cos(a) * q * 25, y + 2 + Math.sin(a) * q * 31, 2, 2, i % 3 ? '#2ee6d6' : '#b06cff'); } }
    if (th.o === 'sea') for (let k = 0; k < 4; k++) for (let x = 0; x < W; x += 3) { const y = H * (.7 + k * .075) + Math.sin(x * .05 + tk * .04 * (k % 2 ? 1 : -1) + k) * 4; R(g, x, y, 3, H, ['#2f86b5', '#1f6a99', '#15507a', '#0c3557'][k]); if (Math.sin(x * .05 + tk * .04 * (k % 2 ? 1 : -1) + k) < -.6) R(g, x, y, 3, 2, '#d8f7ff'); }
    if (th.o === 'bolt' && tk % 90 < 7) { let x = W * (.18 + (tk / 90 | 0) * .37 % .66), y = 0; const r = rnd(tk / 90 | 0); g.globalAlpha = .12; R(g, 0, 0, W, H, '#fff'); g.globalAlpha = 1; while (y < H * .78) { const n = 5 + r() * 9, d = r() * 14 - 7; for (let j = 0; j < n; j++) R(g, x + d * j / n, y + j, 3, 1, '#fff6b0'); x += d; y += n; } }
    if (th.kind) for (const p of parts) {
      const k = th.kind; if (k === 'rise') { p.y -= p.v; p.x += Math.sin(tk * .03 + p.a) * .3; } else if (k === 'side') p.x += p.v * 3; else if (k === 'rain') { p.y += p.v * 4 + 2; p.x -= .7; } else if (k === 'in') { p.d -= p.v * .5; p.a += .012; p.x = cx + Math.cos(p.a) * p.d; p.y = H * .7 + Math.sin(p.a) * p.d * .7; } else { p.y += p.v * .6; p.x += Math.sin(tk * .02 + p.a) * .4; }
      if (p.y < -8 || p.y > H + 8 || p.x > W + 9 || p.x < -9 && k !== 'in' || k === 'in' && p.d < 6) { spawn(p); if (k === 'side') p.x = -8; continue; }
      if (th.o === 'altar' || th.o === 'portal') glyph(p.x, p.y, p.i, p.c, .75); else R(g, p.x, p.y, k === 'side' ? 9 : p.s, k === 'rain' ? 5 : k === 'side' ? 1 : p.s, p.c);
    }
  }
  const im = {}; const cvImg = s => im[s] ??= Object.assign(new Image(), {src: cover(s < 0 ? 'sword' : 'boots', s < 0 ? '#ff8df0' : '#4be3d2')});
  function size() {
    const b = cn.getBoundingClientRect(); if (!b.width) return; S = b.width < 700 ? 2 : 3; W = Math.ceil(b.width / S); H = Math.ceil(b.height / S); cn.width = W; cn.height = H; g = cn.getContext('2d');
    base = cv(W, H); const c = base.getContext('2d'); th.hills || th.o === 'portal' ? land(c) : library(c);
    parts = Array.from({length: th.kind || kind === 'library' ? Math.min(70, 26 + W / 9) | 0 : 0}, () => { const p = spawn(); if (kind === 'library') p.q = Math.random(); else if (th.kind === 'in') p.d = Math.random() * W * .4; else p.y = Math.random() * H; return p; });
    if (Scene.still) open = 1; draw(); if (Scene.still) open = 1;
  }
  return {still: false,
    init(c) { cn = c; const h = cn.parentElement; h.addEventListener('pointermove', e => { const b = cn.getBoundingClientRect(); mouse = [(e.clientX - b.left) / S, (e.clientY - b.top) / S]; }); h.addEventListener('pointerleave', () => mouse = null); h.addEventListener('pointerup', e => e.pointerType !== 'mouse' && (mouse = null)); addEventListener('resize', () => th && size());
      new IntersectionObserver(e => { Scene.vis = e[0].isIntersecting; Scene.run(); }).observe(cn); document.addEventListener('visibilitychange', () => Scene.run()); },
    set(k) { kind = k; th = TH[k] || TH.guide; open = 0; size(); Scene.run(); },
    run() { cancelAnimationFrame(raf); if (!Scene.still && Scene.vis !== false && !document.hidden && th) raf = requestAnimationFrame(frame); }};
})();
