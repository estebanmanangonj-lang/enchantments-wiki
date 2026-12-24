// Enchantments Expansion wiki: views, search, spoilers and the anvil loadout planner.
{
const D = window.WIKI, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E = Object.fromEntries(D.ench.map(e => [e.id, e])), RN = ['', 'I', 'II', 'III', 'IV', 'V'];
const TIER = {normal: ['Evolving', '#c08a5a'], 'contract-rare': ['Rare contract', '#4fc3f7'], 'contract-epic': ['Epic contract', '#c77dff'], 'contract-legendary': ['Legendary contract', '#ffc145'],
  'contract-mythic': ['Mythic contract', '#ff5c6c'], fusion: ['Fusion', '#2fcdb0'], legendary: ['Boss drop', '#ffd166'], curse: ['Curse', '#c2414f'], primordial: ['Primordial', '#2ee6d6'], riftborn: ['Riftborn', '#b06cff'],
  draconic: ['Draconic', '#b026ff'], frostmas: ['Frostmas', '#8fdcff']};
const FR = {normal: '#8fdcff', legendary: '#ffd58a', mythic: '#ff8a97', fusion: '#7fe8d8'};
const src = e => e.group === 'core' ? e.tier : e.group, tierName = e => e.group === 'frostmas' ? 'Frostmas' + (e.tier === 'normal' ? '' : ' ' + e.tier) : TIER[src(e)][0], col = e => e.group === 'frostmas' ? FR[e.tier] : TIER[src(e)][1];
const TN = {fishing_rod: 'Fishing rod', chestplate: 'Chestplate'}, tn = t => TN[t] || t[0].toUpperCase() + t.slice(1);
const face = e => e.on.length > 8 ? 'any' : e.on.length === 4 && e.on[0] === 'helmet' ? 'chestplate' : e.on[0] || 'any';
const img = (e, a = '') => `<img src="${cover(face(e), col(e))}" alt="${a}">`;
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('ee.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ee.' + k, JSON.stringify(v)); } catch {} }};

/* spoilers: the game itself hides Mythics until one appears, and the last 3 abilities until the Ascension */
let open = new Set(store.get('open', [])), all = store.get('all', false);
const secret = e => src(e) === 'contract-mythic' || e.group === 'draconic', sealed = id => !all && !open.has(id), hid = e => secret(e) && sealed(e.id);
const reveal = id => { open.add(id); store.set('open', [...open]); };

/* sound and motion */
let snd = store.get('snd', true), mot = store.get('mot', !matchMedia('(prefers-reduced-motion:reduce)').matches), ac;
function tone(kind) {
  if (!snd) return; try { ac ??= new AudioContext(); } catch { return; } const t = ac.currentTime;
  const osc = (f, d, v, type = 'sine', at = 0, to) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t + at + d); a.gain.setValueAtTime(v, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(a).connect(ac.destination); o.start(t + at); o.stop(t + at + d); };
  const noise = (d, v, f) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length); const s = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; a.gain.value = v; s.connect(l).connect(a).connect(ac.destination); s.start(); };
  if (kind === 'page') noise(.16, .25, 2600);
  if (kind === 'clang') { noise(.05, .5, 3800); for (const [f, v] of [[523, .12], [1391, .09], [2217, .06], [3307, .04]]) osc(f, .7, v); }
  if (kind === 'fuse') [523, 659, 784, 1047, 1319].forEach((f, i) => osc(f, .35, .07, 'square', i * .07));
  if (kind === 'no') osc(170, .18, .1, 'square', 0, 90);
}
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3400); };
function decode(el) { // runes turn into letters, left to right
  const s = el.textContent; if (!mot) return; let n = 0; const step = Math.max(1, s.length / 22), a = document.createTextNode(''), b = document.createElement('span'); b.className = 'rune'; el.replaceChildren(a, b);
  const go = () => { n = Math.min(s.length, n + step); a.data = s.slice(0, n); b.textContent = s.slice(n); if (n < s.length) setTimeout(go, 26); else el.textContent = s; }; go();
}

/* ---------- animations: each one is the datapack's own, played in 3D ---------- */
const FX = D.fx || [], fxOf = f => FX.filter(f).map(m => m.id), FM = Object.fromEntries(FX.map(m => [m.id, m]));
const fxHid = m => m.en && E[m.en] ? hid(E[m.en]) : m.a ? m.a[1] > 2 && sealed(m.a[0] + m.a[1]) : false;
const watch = ids => ids.length ? `<div><button class="wt" data-fx="${ids.join(' ')}">Watch it</button></div>` : '';
const stage = `<div class="fxs"><p class="fxm">Loading the animation</p></div><div class="fxb"><button data-p="t">Pause</button><input type="range" min="0" max="1000" value="0" aria-label="Moment in the animation" data-p="s"><button data-p="i" aria-label="Zoom in">+</button><button data-p="o" aria-label="Zoom out">−</button><button data-p="m" aria-pressed="true">Player</button></div>`;
function mount(r, id) { // r holds one `stage`
  const b = k => $(`[data-p="${k}"]`, r), lab = () => b('t').textContent = Player.paused ? 'Play' : 'Pause'; let hold = false; $('.fxm', r).hidden = false; $('.fxm', r).textContent = 'Loading the animation';
  Player.onbar = q => { if (!hold && r.isConnected) b('s').value = q * 1000; };
  b('t').onclick = () => { Player.toggle(); lab(); }; b('s').onpointerdown = () => hold = true; b('s').onpointerup = () => hold = false; b('s').oninput = e => { if (!Player.paused) { Player.toggle(); lab(); } Player.seek(e.target.value / 1000); };
  b('i').onclick = () => Player.zoom(.82); b('o').onclick = () => Player.zoom(1.22); b('m').onclick = e => { const v = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', v); Player.person(v); }; b('m').setAttribute('aria-pressed', true);
  Player.play($('.fxs', r), id, !mot).then(() => { $('.fxm', r).hidden = true; lab(); }).catch(() => $('.fxm', r).textContent = 'This browser could not load the 3D preview.');
}
const part = (m, i) => m.part ? m.part[0].toUpperCase() + m.part.slice(1) : m.name + (i ? ' ' + (i + 1) : '');
function theater(ids) { const d = $('#fxd'), pick = i => { $('.fxt', d).textContent = FM[ids[i]].name; $$('[data-n]', d).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); mount(d, ids[i]); };
  d.innerHTML = `<div class="fxw"><div class="row" style="justify-content:space-between"><h2 class="fxt"></h2><button class="fxx">Close</button></div>${stage}${ids.length > 1 ? `<div class="tabs">${ids.map((x, i) => `<button data-n="${i}">${esc(ids.every(y => !FM[y].part) ? FM[x].name + ' ' + (i + 1) : FM[x].part ? part(FM[x]) : 'Main')}</button>`).join('')}</div>` : ''}</div>`;
  if (!d.open) d.showModal(); $$('[data-n]', d).forEach(b => b.onclick = () => pick(+b.dataset.n)); $('.fxx', d).onclick = () => d.close(); pick(0); }

/* ---------- library ---------- */
let q = '', kindSel = '', srcSel = '', shown = 60;
const card = e => { const h = hid(e); return `<button class="bk ${/mythic|draconic/.test(src(e) + e.tier) ? 'my sh' : /legendary|riftborn|primordial/.test(src(e) + e.tier) ? 'sh' : ''} ${h ? 'sealed' : ''}" data-e="${e.id}" style="--t:${mix(col(e), .25)}" ${h ? `aria-label="Sealed ${tierName(e)} enchantment for ${esc(e.fits)}"` : ''}><span class="cov">${img(e)}</span><b>${esc(e.name)}</b><small>${esc(e.fits)}${e.max > 1 ? ', max ' + RN[e.max] : ''}<br>${tierName(e)}${e.logs ? (e.since === e.logs[0] ? ', new in ' : ', changed in ') + e.logs[0] : ''}</small><span class="d">${esc(e.desc)}</span></button>`; };
function list() {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  const L = D.ench.filter(e => (!kindSel || e.on.includes(kindSel)) && (!srcSel || src(e) === srcSel) && (!w.length || !hid(e) && w.every(x => (e.name + ' ' + e.desc + ' ' + e.fits + ' ' + tierName(e) + ' ' + (e.catalyst || '')).toLowerCase().includes(x)))).sort((a, b) => w.length ? b.name.toLowerCase().startsWith(w[0]) - a.name.toLowerCase().startsWith(w[0]) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
  $('#cnt').textContent = `${L.length} ${L.length === 1 ? 'enchantment' : 'enchantments'}`;
  $('#shelf').innerHTML = L.slice(0, shown).map(card).join('') || '<p>No book matches. Try another word, or clear the item and source filters.</p>';
  $('#more').hidden = L.length <= shown; $('#more').textContent = `Show ${Math.min(60, L.length - shown)} more`;
}
const V = {};
V.library = ['Library', 'Enchantments Expansion', () => `${D.ench.length} enchantments for version ${D.version}. Pick a book, or move the runes.`, () => `
<div class="stackv"><div class="tools"><input id="q" type="search" placeholder="Search a name or an effect" aria-label="Search enchantments" value="${esc(q)}">
<select id="src" aria-label="Source"><option value="">Every source</option>${Object.entries(TIER).map(([k, v]) => `<option value="${k}" ${k === srcSel ? 'selected' : ''}>${v[0]} (${D.ench.filter(e => src(e) === k).length})</option>`).join('')}</select>
<button id="seal" aria-pressed="${all}">${all ? 'Hide secrets' : 'Reveal secrets'}</button></div>
<div class="kinds" role="group" aria-label="Item">${['', ...Object.keys(ART).filter(t => t !== 'any')].map(t => `<button data-k="${t}" aria-pressed="${t === kindSel}" ${t ? `aria-label="${tn(t)}" title="${tn(t)}"` : ''}>${t ? `<img src="${icon(t)}" alt="">` : 'All'}</button>`).join('')}</div>
<p class="dim" id="cnt"></p></div><div class="shelf" id="shelf" style="margin-top:10px"></div><button id="more" class="pri"></button>`, r => {
  $('#q').oninput = e => { q = e.target.value; shown = 60; list(); }; $('#src').onchange = e => { srcSel = e.target.value; shown = 60; list(); };
  $$('.kinds button').forEach(b => b.onclick = () => { kindSel = b.dataset.k; shown = 60; $$('.kinds button').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); });
  $('#seal').onclick = () => { all = !all; store.set('all', all); if (!all) { open.clear(); store.set('open', []); } $('#seal').textContent = all ? 'Hide secrets' : 'Reveal secrets'; $('#seal').setAttribute('aria-pressed', all); tone('page'); list(); if (all) $$('#shelf .bk[data-e]').filter(b => secret(E[b.dataset.e])).slice(0, 20).forEach(b => decode($('b', b))); };
  $('#more').onclick = () => { shown += 60; list(); }; list();
}];

/* ---------- one book ---------- */
const lk = id => E[id] ? `<button class="lk" data-e="${id}">${esc(hid(E[id]) ? 'Sealed Mythic' : E[id].name)}</button>` : esc(id);
function how(e) {
  if (e.fusion) return `Drop both books on the ritual altar${e.group === 'frostmas' ? '' : ' with 15 levels'}: ${e.fusion.map(lk).join(' + ')}.`;
  if (e.contract) return `Contract Tome from <a href="#contracts">${esc(e.contract[0].toUpperCase() + e.contract.slice(1))} Hunter Contracts</a>. Drop the tome on the altar with the item.`;
  if (e.boss) return `Dropped by ${esc(e.boss)}.`;
  if (e.source) return `${esc(e.source)}${/Shards|Stamps/.test(e.source) ? ' from the shop of the ' + esc(e.npc) : ''}. <a href="#rift">Quests and the Rift</a>`;
  if (e.group === 'frostmas') return `Wintertrader, during <a href="#frostmas">Frostmas</a>. Drop the book onto the item.`;
  if (e.group === 'draconic') return 'Forged on the altar with a book and the Dragon Egg, for 100 levels. Only one can exist, and it dies if its Dragon Heart is destroyed.';
  if (e.catalyst) return `Ritual altar: a Book + <b>${esc(e.catalyst)}</b>, with 5 levels.`;
  return e.lifted ? 'Found on loot, like any curse.' : '';
}
function show(id, first) {
  const e = E[id], d = $('#dlg'); if (!e) return; const h = hid(e), cb = D.combos.filter(c => c.need.flat().includes(id)), ul = D.ultimates.filter(u => u.id === id), se = D.sets.find(s => s.id === id), into = D.ench.filter(x => x.fusion?.includes(id));
  const lv = e.group === 'core' && e.evolves && e.max > 1 ? `<div><h3>Levels</h3><div class="lv">${D.evolve.slice(0, e.max - 1).map(([a, b, c]) => `<b>${a}</b><span>${esc(b)}</span><span>${c} levels</span>`).join('')}</div></div>` : '';
  const fz = e.group === 'frostmas' ? (D.frost.info.Enchanting || '').match(new RegExp('^' + e.tier + ' (\\d+)/(\\d+)', 'im')) : null;
  d.innerHTML = `<div class="book" style="--c:${mix(col(e), -.55)}"><div class="pg"><div class="cov sh">${img(e)}</div><h2 class="${h ? 'rune' : ''}" id="dn">${esc(e.name)}</h2>
<p><b>${tierName(e)}</b><br>${esc(e.fits)}${e.max > 1 ? ', up to level ' + RN[e.max] : ''}</p><div class="row t">${e.on.map(t => `<img src="${icon(t, '#7a1d31')}" alt="${tn(t)}" title="${tn(t)}" style="background:#5b4030;padding:3px">`).join('')}</div>
<div class="row">${h ? `<button id="rv">Break the seal</button>` : `<button id="toanv">Put on the anvil</button>`}<button class="alt" id="cl">Close</button></div></div>
<div class="pg"><p class="big ${h ? 'rune' : ''}" id="dd">${esc(e.desc)}</p>${h ? '<p>This one is a secret on the server too. Mythics stay sealed until a contract reveals them.</p>' : `
${watch(fxOf(m => m.en === id))}<div><h3>How to get it</h3><p>${how(e)}</p></div>${e.evolves || e.lifted ? `<div><h3>${e.lifted ? 'How to lift it' : 'How it grows'}</h3><p>${esc(e.evolves || e.lifted)}</p></div>` : ''}${lv}
${fz ? `<div><h3>Levels</h3><div class="lv"><b>II</b><span>Frost Shards</span><span>${fz[1]}</span><b>III</b><span>Frost Shards</span><span>${fz[2]}</span></div></div>` : ''}
${ul.map(u => `<div><h3>Ultimate: ${esc(u.name)}</h3><p>${esc(u.text)}. Needs a Legendary item.</p></div>`).join('')}${se ? `<div><h3>Full set</h3><p>On all 4 armor pieces: ${esc(se.text)}.</p></div>` : ''}
${into.length ? `<div><h3>Fuses into</h3><div class="row">${into.map(x => lk(x.id)).join('')}</div></div>` : ''}
${cb.length ? `<div><h3>Combos</h3>${cb.map(c => `<p><b>${esc(c.name)}.</b> ${esc(c.frost ? c.text : c.text)}</p>`).join('')}</div>` : ''}${e.logs ? `<p>Mentioned in ${e.logs.map(esc).join(', ')}. <a href="#changelog">Changelog</a></p>` : ''}`}</div></div>`;
  if (!d.open) { d.showModal(); tone('page'); } d.scrollTop = 0; $('#cl').onclick = () => d.close();
  if (h) $('#rv').onclick = () => { reveal(id); tone('fuse'); show(id, true); refresh(); }; else { decode($('#dn')); if (first) decode($('#dd')); $('#toanv').onclick = () => { d.close(); toAnvil(e); }; }
}
const refresh = () => { if (view === 'library') list(); else if (view === 'anvil') paint(); };

/* ---------- guide ---------- */
const rule = n => D.rules.find(r => r.name === n)?.text || '';
V.guide = ['Guide', 'How it works', () => 'Everything grows as you use it. Open the menu in game with /trigger ee.menu.', () => `
<h2>Evolve an enchantment</h2><p style="margin:12px 0 18px">Tables and anvils only give level I. Use the item until it says READY TO EVOLVE, then drop it on the ritual altar with the material while you have the levels. Each level needs far more use than the last.</p>
<div class="steps">${D.evolve.map(([a, b, c], i) => `<div style="padding-bottom:${18 + i * 26}px"><b>${a}</b><span>${esc(b)}</span><span class="dim">${c} levels</span></div>`).join('')}</div>
<div class="grid2 mt">${['Ritual Altar', 'Legendary', 'Upgrade Paths', 'Titles & Stats', 'Trophies & Duels'].map(n => `<div class="tile"><h3>${n}</h3><p>${esc(rule(n))}</p></div>`).join('')}
<div class="tile"><h3>Slots</h3><p>Every item holds 3 enchantments from the pack, 4 on netherite. Each Enchanted Echo Shard adds one more. An item holds 1 Mythic, and up to 2 Prime Shards make room for 3.</p></div></div>
<h2 class="mt">Living items</h2><p style="margin:12px 0 18px">${esc(rule('Living Items'))}</p><div class="tile" style="background:var(--panel);padding:24px"><p class="lore" id="vo"></p><p class="dim" id="vw"></p><div><button id="vb">Hear another</button></div></div>`, () => {
  const who = {miner: 'A grumpy pickaxe', warrior: 'An arrogant blade', sniper: 'A calculating bow', worker: 'A cheerful tool', guardian: 'Protective armor', drama: 'Dramatic boots', stoic: 'A calm shield'}, ks = Object.keys(D.voices).filter(k => who[k.split('.')[0]]);
  const say = () => { const k = ks[Math.random() * ks.length | 0], L = D.voices[k]; $('#vo').textContent = L[Math.random() * L.length | 0]; $('#vw').textContent = who[k.split('.')[0]]; decode($('#vo')); }; $('#vb').onclick = () => { tone('page'); say(); }; say();
}];

/* ---------- anvil ---------- */
const HAND = ['sword', 'axe', 'mace', 'spear', 'trident', 'bow', 'crossbow', 'pickaxe', 'shovel', 'hoe', 'shears', 'fishing_rod', 'brush'];
const PC = {helmet: ['Helmet', ['helmet']], chest: ['Chest', ['chestplate', 'elytra']], legs: ['Leggings', ['leggings']], boots: ['Boots', ['boots']], main: ['Main hand', HAND], side: ['Second tool', HAND], shield: ['Shield', ['shield']]};
const blank = () => Object.fromEntries(Object.entries(PC).map(([k, v]) => [k, {t: k === 'side' ? 'mace' : v[1][0], e: [], n: 1, echo: 0, pr: 0}]));
let B = blank(), cur = 'main', pq = '', undo = [];
const EX = [['Bloodlust blade', 'main-sword-n1e0p0--frenzy--life-steal--momentum'], ['Meteor diver', 'boots-boots-n1e0p0--downfall--swiftness--side-mace-n1e0p0--thunder-strike--shockwave'], ['Night explorer', 'helmet-helmet-n1e0p0--echolocation--vision--chest-elytra-n1e0p0--parachute--flight--side-fishing_rod-n1e0p0--grapple--angler']].map(([a, b]) => [a, b.replace('fishing_rod', 'fishing-rod')]);
const enc = () => Object.entries(B).filter(([, p]) => p.e.length).map(([k, p]) => [`${k}-${p.t.replace('_', '-')}-n${p.n}e${p.echo}p${p.pr}`, ...p.e].join('--')).join('--');
function dec(s) { const b = blank(); let p = null, first; for (const t of s.split('--')) { const m = t.match(/^(helmet|chest|legs|boots|main|side|shield)-([a-z-]+)-n([01])e(\d+)p([0-2])$/); if (m && PC[m[1]][1].includes(m[2].replace('-', '_'))) { p = b[m[1]]; first ??= m[1]; Object.assign(p, {t: m[2].replace('-', '_'), n: +m[3], echo: Math.min(20, +m[4]), pr: +m[5]}); } else if (p && E[t] && !why(E[t], p)) p.e.push(t); } return first && [b, first]; }
const cap = p => 3 + p.n + p.echo, used = p => p.e.filter(i => E[i].slot).length;
function why(e, p) {
  if (p.e.includes(e.id)) return 'It already has ' + e.name + '.';
  if (!e.on.includes(p.t)) return `${e.name} goes on ${e.fits.toLowerCase()}, not on a ${tn(p.t).toLowerCase()}.`;
  if (src(e) === 'contract-mythic' && p.e.filter(i => src(E[i]) === 'contract-mythic').length > p.pr) return p.pr < 2 ? 'Only 1 Mythic fits. Add a Prime Shard to make room.' : 'An item can hold 3 Mythics at most.';
  if (/primordial|riftborn/.test(e.group) && p.e.some(i => /primordial|riftborn/.test(E[i].group))) return 'Only 1 Primordial or Riftborn enchantment fits per item.';
  if (e.slot && used(p) >= cap(p)) return `All ${cap(p)} slots are full. Add an Echo Shard for one more.`;
  return '';
}
function combos() {
  const on = [], near = [], P = Object.values(B), has = i => P.some(p => p.e.includes(i));
  for (const c of D.combos) { const hit = c.need.map(n => n.some(has)), ok = c.same ? P.some(p => c.need.every(n => n.some(i => p.e.includes(i)))) : hit.every(Boolean); if (ok) on.push(c); else if (hit.filter(Boolean).length === c.need.length - 1) near.push([c, c.need[hit.indexOf(false)]]); else if (hit.every(Boolean)) near.push([c, null]); }
  for (const s of D.sets) { const n = ['helmet', 'chest', 'legs', 'boots'].filter(k => B[k].e.includes(s.id)).length; if (n === 4) on.push({name: s.name + ' set', text: 'All 4 armor pieces: ' + s.text}); }
  return {on, near};
}
function toAnvil(e) {
  if (view !== 'anvil') { location.hash = 'anvil'; route(); }
  const K = Object.keys(PC), can = k => PC[k][1].some(t => e.on.includes(t));
  const k = e.on.includes(B[cur].t) ? cur : K.find(k => e.on.includes(B[k].t)) || K.find(k => can(k) && !B[k].e.length) || K.find(can);
  if (!e.on.includes(B[k].t)) { undo.push(JSON.stringify(B)); B[k].t = PC[k][1].find(t => e.on.includes(t)); B[k].e = B[k].e.filter(i => E[i].on.includes(B[k].t)); }
  cur = k; paint(); strike(e);
}
function strike(e) {
  const p = B[cur], w = why(e, p); if (w) { tone('no'); toast(w); return; }
  const before = combos().on.map(c => c.name); undo.push(JSON.stringify(B)); p.e.push(e.id); const fresh = combos().on.filter(c => !before.includes(c.name)); save(); paint(); Anv.hit(col(e), fresh.length); tone('clang'); if (fresh.length) { setTimeout(() => tone('fuse'), 180); toast('Combo: ' + fresh.map(c => c.name).join(', ')); }
}
const save = () => { store.set('build', enc()); try { history.replaceState(null, '', '#' + (enc() ? 'b--' + enc() : 'anvil')); } catch {} };
V.anvil = ['Anvil', 'Build planner', () => 'Pick an item, then tap a book to strike it in. Combos light up across your whole gear.', () => `<div class="row" style="margin-bottom:20px"><span class="dim">Example builds</span>${EX.map((x, i) => `<button data-x="${i}">${x[0]}</button>`).join('')}</div>
<div class="anv"><div class="L stackv"><div class="gear" id="gear" role="group" aria-label="Gear"></div><div class="stage" id="stage"><canvas id="ac"></canvas></div><div class="row" id="opt"></div><div class="slots" id="slots"></div><div class="stackv" id="cmb"></div>
<div class="row"><button class="pri" id="cp">Copy build</button><button id="ud">Undo</button><button id="cr">Clear all</button></div><div class="tools" style="grid-template-columns:1fr auto"><input id="code" placeholder="Paste a build link or code" aria-label="Build link or code"><button id="ld">Load</button></div></div>
<div class="stackv" style="align-content:start"><input id="pq" type="search" aria-label="Search books that fit" value="${esc(pq)}"><div class="pick" id="pick"></div></div></div>`, () => {
  Anv.init($('#ac')); paint(); $$('[data-x]').forEach(b => b.onclick = () => load(EX[b.dataset.x][1]));
  $('#pq').oninput = e => { pq = e.target.value; books(); }; $('#ud').onclick = () => { if (!undo.length) return toast('Nothing to undo.'); B = JSON.parse(undo.pop()); save(); paint(); }; $('#cr').onclick = () => { undo.push(JSON.stringify(B)); B = blank(); save(); paint(); };
  $('#cp').onclick = async () => { if (!enc()) return toast('Add a book first.'); const framed = window.top !== window.self, code = 'b--' + enc(), txt = framed ? code : location.href.split('#')[0] + '#' + code; try { await navigator.clipboard.writeText(txt); toast(framed ? 'Build code copied. Your friends paste it here to load it.' : 'Build link copied.'); } catch { $('#code').value = txt; $('#code').select(); toast('Copy the text from the box below.'); } };
  $('#ld').onclick = () => load($('#code').value.trim().replace(/^.*#/, '').replace(/^b--/, ''));
  const s = $('#stage'); s.ondragover = e => { e.preventDefault(); s.classList.add('over'); }; s.ondragleave = () => s.classList.remove('over'); s.ondrop = e => { e.preventDefault(); s.classList.remove('over'); const x = E[e.dataTransfer.getData('text')]; if (x) strike(x); };
}];
function load(c) { const r = dec(c); if (!r) { tone('no'); return toast('That is not a build code.'); } undo.push(JSON.stringify(B)); [B, cur] = r; save(); paint(); Anv.hit('#4be3d2', combos().on.length); tone('clang'); }
function books() {
  const p = B[cur], w = pq.toLowerCase(); $('#pq').placeholder = `Search books for your ${tn(p.t).toLowerCase()}`; const near = new Set(combos().near.flatMap(n => n[1] || []));
  const L = D.ench.filter(e => e.on.includes(p.t) && !p.e.includes(e.id) && (!w || !hid(e) && (e.name + ' ' + e.desc + tierName(e)).toLowerCase().includes(w))).sort((a, b) => near.has(b.id) - near.has(a.id) || hid(a) - hid(b) || a.name.localeCompare(b.name));
  $('#pick').innerHTML = L.map(e => `<button draggable="true" data-add="${e.id}" class="${hid(e) ? 'sealed' : ''}" style="--t:${mix(col(e), .25)}">${img(e)}<b>${esc(e.name)}</b><small>${near.has(e.id) ? 'Completes a combo. ' : ''}${hid(e) ? 'Sealed Mythic' : `${tierName(e)}. ${esc(e.desc)}`}</small></button>`).join('') || '<p class="dim">No book fits that search.</p>';
  $$('[data-add]').forEach(b => { const e = E[b.dataset.add]; b.onclick = () => hid(e) ? show(e.id) : strike(e); b.ondragstart = v => hid(e) ? v.preventDefault() : v.dataTransfer.setData('text', e.id); });
}
function paint() {
  const p = B[cur], T = PC[cur][1]; $('#gear').innerHTML = Object.entries(PC).map(([k, v]) => `<button data-g="${k}" class="${B[k].e.length ? '' : 'off'}" aria-pressed="${k === cur}" aria-label="${v[0]}: ${tn(B[k].t)}" title="${v[0]}"><img src="${icon(B[k].t)}" alt="">${B[k].e.length ? `<span class="n">${B[k].e.length}</span>` : ''}</button>`).join('');
  $$('[data-g]').forEach(b => b.onclick = () => { cur = b.dataset.g; paint(); });
  const st = (k, l, v, m) => `<span class="stp"><button data-s="${k}" data-d="-1" aria-label="Fewer ${l}">−</button><span>${v} ${l}</span><button data-s="${k}" data-d="1" data-m="${m}" aria-label="More ${l}">+</button></span>`;
  $('#opt').innerHTML = (T.length > 1 ? `<select id="ty" aria-label="Item">${T.map(t => `<option value="${t}" ${t === p.t ? 'selected' : ''}>${tn(t)}</option>`).join('')}</select>` : '') + `<button id="nt" aria-pressed="${!!p.n}">${p.n ? 'Netherite' : 'Not netherite'}</button>` + st('echo', p.echo === 1 ? 'Echo Shard' : 'Echo Shards', p.echo, 20) + st('pr', p.pr === 1 ? 'Prime Shard' : 'Prime Shards', p.pr, 2);
  const trim = () => { const o = p.e; p.e = []; const out = []; for (const i of o) why(E[i], p) ? out.push(E[i].name) : p.e.push(i); if (out.length) toast(out.join(', ') + ' no longer fits.'); save(); paint(); };
  if ($('#ty')) $('#ty').onchange = e => { undo.push(JSON.stringify(B)); p.t = e.target.value; trim(); }; $('#nt').onclick = () => { undo.push(JSON.stringify(B)); p.n ^= 1; trim(); };
  $$('[data-s]').forEach(b => b.onclick = () => { undo.push(JSON.stringify(B)); const k = b.dataset.s; p[k] = Math.max(0, Math.min(k === 'pr' ? 2 : 20, p[k] + +b.dataset.d)); trim(); });
  const free = cap(p) - used(p); $('#slots').innerHTML = p.e.map(i => `<div>${img(E[i])}<span class="g">${lk(i)}${E[i].slot ? '' : '<br><small class="dim">uses no slot</small>'}</span><button class="x" data-r="${i}" aria-label="Remove ${esc(E[i].name)}">Remove</button></div>`).join('') + `<div class="em">${free} of ${cap(p)} slots free</div>`;
  $$('[data-r]').forEach(b => b.onclick = () => { undo.push(JSON.stringify(B)); p.e = p.e.filter(i => i !== b.dataset.r); save(); paint(); });
  const c = combos(); $('#cmb').innerHTML = c.on.map(x => `<div class="got"><b>${esc(x.name)}</b><span>${esc(x.text)}</span></div>`).join('') + c.near.slice(0, 3).map(([x, n]) => `<div class="got near"><b>Almost: ${esc(x.name)}</b><span>${n ? 'Add ' + n.map(i => esc(E[i].name)).join(' or ') + '.' : 'Both books must be on the same item.'}</span></div>`).join('');
  Anv.item(p); books();
}
const Anv = (() => { // the anvil, the item on it, the hammer and the sparks
  let c, g, W, H, it = null, sp = [], ham = 0, raf = 0, n = 0, gl = 0;
  const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x | 0, y | 0, w, h); };
  function draw() {
    if (!c?.isConnected) { raf = 0; return; } const cx = W >> 1, y = H - 38; R(0, 0, W, H, '#120a1c'); for (let j = 0; j < H; j += 9) for (let i = (j / 9 % 2) * 9 - 9; i < W; i += 18) R(i, j, 17, 8, (i * 7 + j * 3) % 5 ? '#170e23' : '#1d122b');
    const q = g.createRadialGradient(cx, y - 14, 2, cx, y - 14, 85); q.addColorStop(0, n ? '#b58cff66' : '#ffb35c33'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, W, H); R(0, H - 8, W, 8, '#2a1a18'); R(0, H - 8, W, 1, '#54362c');
    R(cx - 42, y, 84, 9, '#59606f'); R(cx - 42, y, 84, 2, '#a9b4c4'); R(cx - 56, y + 1, 14, 5, '#59606f'); R(cx - 56, y + 1, 14, 1, '#a9b4c4'); R(cx - 26, y + 9, 52, 5, '#3f4552'); R(cx - 15, y + 14, 30, 9, '#333845'); R(cx - 15, y + 14, 5, 9, '#4d5463'); R(cx - 28, y + 23, 56, 8, '#4b5261'); R(cx - 28, y + 23, 56, 2, '#7d8798');
    if (it) { const s = 4, x = cx - 6 * s, top = y - 12 * s + 2 - (ham ? 0 : Math.sin(gl * .06) * 1.5), a = ART[it].split('\n'); a.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; R(x + i * s, top + j * s, s, s, PAL[ch]); if (n) { const d = (i + j - gl * .35) % 16; const e = (d + 16) % 16; if (e < 3) { g.globalAlpha = .55; R(x + i * s, top + j * s, s, s, '#e08cff'); g.globalAlpha = 1; } } })); }
    if (ham > 0) { const k = ham / 9, hx = cx + 14 + k * 34, hy = y - 52 - k * 30; R(hx - 4, hy, 26, 15, '#6d7687'); R(hx - 4, hy, 26, 3, '#cbd5e3'); R(hx + 6, hy - 26, 6, 26, '#8a5a34'); ham--; }
    sp = sp.filter(p => (p.x += p.vx, p.y += p.vy, p.vy += .16, --p.l > 0)); for (const p of sp) R(p.x, p.y, p.s, p.s, p.l > 8 ? p.c : '#ff9d4c');
    gl++;
  }
  let last = 0; const loop = t => { if (!c?.isConnected) { raf = 0; return; } raf = requestAnimationFrame(loop); if (t - last > 30) { last = t; draw(); } };
  return {init(e) { c = e; const b = c.parentElement.getBoundingClientRect(); W = c.width = Math.ceil(b.width / 2); H = c.height = Math.ceil(b.height / 2); g = c.getContext('2d'); cancelAnimationFrame(raf); mot ? raf = requestAnimationFrame(loop) : draw(); },
    item(p) { it = p.t; n = p.e.length; if (!mot) draw(); }, hit(k, big) { if (!mot || !c) return; ham = 9; const cx = W >> 1; setTimeout(() => { for (let i = 0; i < (big ? 130 : 38); i++) { const a = Math.random() * 6.28, v = Math.random() * (big ? 5 : 3); sp.push({x: cx, y: H - 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, l: 16 + Math.random() * 28, s: Math.random() < .4 ? 3 : 2, c: big ? ['#4be3d2', '#ff8df0', '#ffd166', '#fff'][i % 4] : i % 2 ? k : '#fff3c9'}); } }, 200); }};
})();

/* ---------- animation theater ---------- */
let fq = '', fcat = '', fid = '';
const HIT = ['supernova', 'ult_storm', 'dragon_awaken', 'rx_gate', 'eruption', 'fz_start', 'ult_forest', 'whirlwind'].filter(i => FM[i] && !fxHid(FM[i]));
V.animations = ['Animations', 'Animations', () => '', () => `<div class="thea"><div class="fxw" id="fxv"><div class="row" style="justify-content:space-between"><h1 class="fxt" style="font-size:clamp(28px,5vw,42px)"></h1><span id="fxl"></span></div>${stage}<p class="dim">Drag to look around. These are the datapack's real blocks, keyframes and particles, without the sounds.</p></div>
<div class="stackv" style="align-content:start"><div class="tools" style="grid-template-columns:1fr"><input id="fq" type="search" placeholder="Search ${FX.length} animations" aria-label="Search animations" value="${esc(fq)}"><select id="fcat" aria-label="Kind"><option value="">Every kind</option>${[...new Set(FX.map(m => m.cat))].map(c => `<option ${c === fcat ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="fxg" id="fxg"></div></div></div>`, () => {
  const pick = (i, scroll) => { const m = FM[i]; if (fxHid(m)) { if (m.en) show(m.en); else { sub = m.a[0]; location.hash = sub; } return; } fid = i; $('#fxv .fxt').textContent = m.name + (m.part ? ': ' + m.part : ''); $('#fxl').innerHTML = m.en ? `<button data-e="${m.en}">Open its book</button>` : m.a ? `<a href="#${m.a[0]}">${el[m.a[0]].name} abilities</a>` : ''; mount($('#fxv'), i); $$('#fxg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === i)); if (scroll && innerWidth < 980) $('#fxv').scrollIntoView({block: 'start'}); };
  const paintL = () => { const w = fq.toLowerCase(), L = FX.filter(m => (!fcat || m.cat === fcat) && (!w || !fxHid(m) && (m.name + ' ' + (m.part || '') + ' ' + m.cat).toLowerCase().includes(w))); $('#fxg').innerHTML = L.map(m => `<button data-i="${m.id}" aria-pressed="${m.id === fid}" ${fxHid(m) ? 'aria-label="Sealed animation"' : ''}><span class="${fxHid(m) ? 'rune' : ''}">${esc(m.name)}</span>${m.part ? `<small>${esc(m.part)}</small>` : ''}</button>`).join('') || '<p class="dim">No animation matches that search.</p>'; $$('#fxg button').forEach(b => b.onclick = () => pick(b.dataset.i, 1)); };
  $('#fq').oninput = e => { fq = e.target.value; paintL(); }; $('#fcat').onchange = e => { fcat = e.target.value; paintL(); }; paintL(); pick(fid && !fxHid(FM[fid]) ? fid : HIT[0] || FX.find(m => !fxHid(m)).id);
}];

/* ---------- recipes, contracts ---------- */
const fus = L => `<div class="recipe">${L.map(e => `<div class="fu"><button class="i" data-e="${e.fusion[0]}" aria-label="${esc(E[e.fusion[0]]?.name)}">${E[e.fusion[0]] ? img(E[e.fusion[0]]) : ''}</button><span class="plus">+</span><button class="i" data-e="${e.fusion[1]}" aria-label="${esc(E[e.fusion[1]]?.name)}">${E[e.fusion[1]] ? img(E[e.fusion[1]]) : ''}</button><span class="plus">=</span><div>${lk(e.id)}<br><small class="dim">${e.fusion.map(i => esc(E[i]?.name || i)).join(' + ')}</small></div></div>`).join('')}</div>`;
const cob = L => `<div class="recipe">${L.map(c => `<div class="co"><h3>${esc(c.name)}</h3><p>${c.frost ? '' : esc(c.text)}</p>${watch(fxOf(m => m.c === D.combos.indexOf(c)))}<div class="row">${c.need.map(n => n.map(lk).join(' or ')).join('<span class="plus">+</span>')}</div></div>`).join('')}</div>`;
V.recipes = ['Recipes', 'Fusions and combos', () => 'Two books on the altar, or two on your gear.', () => `<h2>Fusions</h2><p style="margin:10px 0 22px">Drop both books on the altar with a player with 15+ levels nearby. Fusion effects trigger by chance, not on every hit.</p>${fus(D.ench.filter(e => e.fusion && e.group === 'core'))}
<h2 class="mt" style="margin-bottom:22px">Combos</h2>${cob(D.combos.filter(c => !c.frost))}<h2 class="mt" style="margin-bottom:22px">Armor sets</h2><div class="grid2">${D.sets.map(s => `<div class="tile"><h3>${esc(s.name)}</h3><p>On all 4 pieces: ${esc(s.text)}</p>${lk(s.id)}</div>`).join('')}</div>
<h2 class="mt">Ultimates</h2><p style="margin:10px 0 22px">An item with 3 maxed enchantments turns Legendary and unlocks these. Sneak and right-click.</p><div class="grid2">${D.ultimates.map(u => `<div class="tile"><h3>${esc(u.name)}</h3><p>${esc(u.text[0].toUpperCase() + u.text.slice(1))}.</p><div>${lk(u.id)}</div>${watch(fxOf(m => m.u === u.id))}</div>`).join('')}</div>`];
let ct = '';
V.contracts = ['Contracts', 'Hunter contracts', () => 'Throw a Lectern on the ritual altar with 20 levels to summon the Bounty Master.', () => { const K = {rare: ['60% of offers', '#2a8fc0'], epic: ['30% of offers', '#8d3fc9'], legendary: ['10% of offers', '#c98a12'], mythic: ['One every 10 days', '#c22839']}; return `
<p style="margin-bottom:20px">He offers 3 contracts, new every Minecraft day, and you work on one at a time. The Mythic is a fourth offer that stays for 10 Minecraft days. The reward is a Contract Tome with an enchantment you can't get any other way.</p>
<div class="tabs" style="margin-bottom:22px">${['', ...Object.keys(K)].map(k => `<button data-c="${k}" aria-pressed="${k === ct}">${k ? k[0].toUpperCase() + k.slice(1) : 'All'} (${D.contracts.filter(c => !k || c.t === k).length})</button>`).join('')}</div>
<div class="board">${D.contracts.filter(c => !ct || c.t === ct).map(c => `<div class="note" style="--c:${K[c.t][1]}"><b>${esc(c.goal)}</b><small>${esc(c.reward)}<br>${K[c.t][0]}</small></div>`).join('')}</div>`; }, () => $$('[data-c]').forEach(b => b.onclick = () => { ct = b.dataset.c; tone('page'); body(); })];

/* ---------- elements ---------- */
const el = {}; D.elements.forEach(x => el[x.id] = x);
V.elements = ['Elements', '', () => '', () => { const x = el[sub], T = TH[sub].c, ab = (a, i) => { const h = i > 2 && sealed(sub + i); return `<article class="${h ? 'sealed' : ''}"><h3 class="${h ? 'rune' : ''}">${esc(a.name)}</h3>${h ? `<p>Sealed until the Ascension, after your third rebirth.</p><div><button data-ab="${sub + i}">Break the seal</button></div>` : `<p>${esc(a.text)}</p><div class="kv">${a.stats.map(([k, v]) => `<span class="dim">${esc(k)}</span><b>${esc((([p, w]) => w ? p === w ? p : `${p}, ${w} in PvP` : p)(v.split(' / ')))}</b>`).join('')}</div>${watch(fxOf(m => m.a && m.a[0] === sub && m.a[1] === i))}`}</article>`; };
  return `<div class="tabs" style="margin-bottom:26px">${D.elements.map(e => `<a href="#${e.id}" ${e.id === sub ? 'aria-current="page"' : ''}>${e.name}</a>`).join('')}</div>
<div class="grid2"><div class="tile"><h3>${esc(x.weapon)}</h3><p><b>Weakness:</b> ${esc(x.weak)}</p><p>At the Ascension it becomes the <b>${esc(x.weapon2)}</b>, and ${x.name} becomes ${x.phase2}.</p></div><div class="tile"><h3>Controls</h3><p>F casts the selected ability. Shift + F switches to the next one. The weapon is unbreakable and soulbound.</p><p><b>XP bonus x1.5:</b> ${esc(x.bonus)}</p></div></div>
<h2 class="mt">Abilities</h2><p style="margin:10px 0 20px" class="dim">Values at level 100, before rebirth stars and boons.</p><div class="ab">${x.abilities.map(ab).join('')}</div>
<h2 class="mt" style="margin-bottom:20px">Passives</h2><div class="grid2">${x.passives.map(p => `<div class="tile"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div>`).join('')}</div>
<h2 class="mt" style="margin-bottom:20px">The three rebirths</h2><div class="grid2">${(x.trials || []).map((t, i) => `<div class="tile"><h3>${['Trial of Rebirth I', 'Trial of Rebirth II', 'Trial of Ascension'][i]}</h3><p>${esc(t)}</p></div>`).join('')}</div>
<p class="lore mt">${esc(x.lore[9 * (new Date().getDate() % 2)] || x.lore[0])}</p>`; }, () => $$('[data-ab]').forEach(b => b.onclick = () => { reveal(b.dataset.ab); tone('fuse'); const i = +b.dataset.ab.slice(-1); body(); decode($$('.ab h3')[i]); decode($('p', $$('.ab article')[i])); })];

/* ---------- rift, frostmas ---------- */
const shop = L => `<div class="shelf">${L.map(card).join('')}</div>`, by = f => D.ench.filter(f);
V.rift = ['Rift', 'The Rift and Primordials', () => 'Rooms, bosses and the rarest shop on the server.', () => `<h2>Rifts</h2><div class="steps" style="margin-top:20px">${D.rift.rifts.map((r, i) => `<div style="padding-bottom:${16 + i * 22}px;border-color:${['#4be3d2', '#4fc3f7', '#8c7bff', '#b06cff'][i]}"><b>${parseInt(r.rooms)}</b><span>rooms, ${esc(r.name)}</span><span class="dim">${esc(r.cost)}</span></div>`).join('')}</div>
<div class="grid2 mt"><div class="tile"><h3>Rules</h3>${D.rift.rules.map(t => `<p>${esc(t)}</p>`).join('')}</div><div class="tile"><h3>Corruptions</h3><p class="dim">Each one adds 25% more Rift Shards. In Epic Rifts, from the third one on.</p>${D.rift.corruptions.map(c => `<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p>`).join('')}</div><div class="tile"><h3>Boons</h3><p class="dim">Treasure rooms let you pick 1 of 3.</p>${D.rift.boons.map(c => `<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p>`).join('')}</div></div>
<h2 class="mt" style="margin-bottom:16px">Riftborn enchantments</h2>${shop(by(e => e.group === 'riftborn'))}<h2 class="mt">Primordial enchantments</h2><p style="margin:10px 0 16px">One per item. They don't count toward the Mythic limit.</p>${shop(by(e => e.group === 'primordial'))}
<h2 class="mt" style="margin-bottom:16px">Quests</h2><div class="grid2">${D.quests.map(n => `<div class="tile"><h3>${esc(n.npc)}</h3>${n.list.map(([a, b, c]) => `<p><b>${esc(a)}.</b> ${esc(b)}<br><span class="dim">${esc(c)}</span></p>`).join('')}</div>`).join('')}</div>`];
V.frostmas = ['Frostmas', 'Frostmas', () => 'The Wintertrader is trapped in eternal ice. The whole server shares the quest to free him.', () => `<h2>The quest</h2><div class="steps" style="margin-top:20px">${D.frost.quests.map(([a, b], i) => `<div style="border-color:#8fdcff;background:#ffffff14"><b>${i + 1}</b><span><b style="font-size:21px">${esc(a)}</b></span><span class="dim">${esc(b) || 'Melt the ice'}</span></div>`).join('')}</div>
<div class="grid2 mt">${Object.entries(D.frost.info).map(([k, v]) => `<div class="tile"><h3>${esc(k)}</h3>${v.replace(' Fusions are on the last pages.', '').split(/\n+/).map(t => `<p>${esc(t)}</p>`).join('')}</div>`).join('')}</div>
<h2 class="mt" style="margin-bottom:16px">Winter enchantments</h2>${shop(by(e => e.group === 'frostmas').sort((a, b) => ['normal', 'legendary', 'mythic', 'fusion'].indexOf(a.tier) - ['normal', 'legendary', 'mythic', 'fusion'].indexOf(b.tier)))}
<h2 class="mt" style="margin-bottom:22px">Frostmas fusions</h2>${fus(by(e => e.group === 'frostmas' && e.fusion))}<h2 class="mt" style="margin-bottom:22px">Frostmas combos</h2>${cob(D.combos.filter(c => c.frost))}`];

/* ---------- titles, changelog ---------- */
const lum = h => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.substr(i, 2), 16) * [.3, .59, .11][k], 0), bright = c => { let x = [...c].sort((a, b) => lum(b) - lum(a))[0] || '#dddddd'; while (lum(x) < 135) x = mix(x, .2); return x; };
V.titles = ['Titles', `${D.titles.length} titles`, () => 'Earn them, then equip one with /trigger ee.title so it shows in the player list.', () => `<div class="ttl">${D.titles.map(t => `<div><b style="color:${bright(t.c)}">${esc(t.name)}</b><span class="dim">${esc(t.how)}</span></div>`).join('')}</div>`];
let lg = 0;
const md = s => {
  const inl = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  const row = (l, c) => `<tr>${l.trim().replace(/^\||\|$/g, '').split('|').map(x => `<${c}>${inl(x.trim())}</${c}>`).join('')}</tr>`;
  let o = '', open = [], T = 0;
  const lists = n => { while (open.length && open.at(-1) > n) { o += '</li></ul>'; open.pop(); } }, table = () => { if (T) o += '</tbody></table></div>'; T = 0; };
  for (const l of s.split(/\r?\n/)) {
    const m = l.match(/^(\s*)[-*] (.*)/), h = l.match(/^(#{1,4}) (.*)/);
    if (/^\s*\|/.test(l)) { lists(-1); if (/^[\s|:-]+$/.test(l)) continue; if (T) o += row(l, 'td'); else { o += `<div class="tbl"><table><thead>${row(l, 'th')}</thead><tbody>`; T = 1; } continue; }
    table();
    if (m) { const n = m[1].length; lists(n); if (open.at(-1) === n) o += '</li>'; else { o += '<ul>'; open.push(n); } o += `<li>${inl(m[2])}`; continue; }
    if (!l.trim()) continue;
    lists(-1);
    const k = h && Math.max(2, h[1].length); o += h ? `<h${k}>${inl(h[2])}</h${k}>` : `<p>${inl(l)}</p>`;
  }
  table(); lists(-1); return o;
};
V.changelog = ['Changelog', 'Changelog', () => 'One book per version, the newest first.', () => { const L = D.logs.some(l => l.v === 'v' + D.version) ? D.logs : [{v: 'v' + D.version, md: ''}, ...D.logs], x = L[lg] || L[0], C = ['#8e2f3f', '#2f6f77', '#6a4a9c', '#a06a2a', '#39507f']; return `<div class="spines">${L.map((l, i) => `<button data-l="${i}" aria-pressed="${l === x}" style="--c:${C[i % 5]}">${esc(l.v)}</button>`).join('')}</div>
<div class="log" style="margin-top:22px">${x.md ? md(x.md) : `<h2>${esc(x.v)}</h2><p>The notes for this version haven't been added yet.</p>`}</div>${x.ench?.length ? `<h2 class="mt" style="margin-bottom:16px">In this version</h2>${shop(x.ench.map(i => E[i]))}` : ''}`; }, () => $$('[data-l]').forEach(b => b.onclick = () => { const x = $('.spines').scrollLeft; lg = +b.dataset.l; tone('page'); body(); $('.spines').scrollLeft = x; })];

/* ---------- what's new: everything one version adds, the newest first ---------- */
const NW = D.logs.filter(l => l.news); let nv = 0;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, nfx = l => l.news.fresh.reduce((a, i) => a + fxOf(m => m.en === i).length, 0);
const newBook = e => { const h = hid(e), s = h ? 'rune' : ''; return `<article style="--t:${mix(col(e), .25)}"><button class="cov sh" data-e="${e.id}" aria-label="Open ${h ? 'a sealed book' : esc(e.name)}">${img(e)}</button><div><h3 class="${s}">${esc(e.name)}</h3><p class="dim">${esc(e.fits)}, ${tierName(e)}</p><p class="${s}">${esc(e.desc)}</p>${h ? '' : `<p class="dim">${how(e)}</p>${watch(fxOf(m => m.en === e.id))}`}</div></article>`; };
V.news = ["What's New", "What's New", () => 'Everything each version adds, the newest first.', () => {
  const x = NW[nv]; if (!x) return '<p>No version notes yet.</p>';
  const n = x.news, F = n.fresh, a = nfx(x), old = NW.slice(nv + 1).filter(l => l.news.fresh.length).slice(0, 3);
  return `<div class="tabs" role="group" aria-label="Version">${NW.map((l, i) => `<button data-nv="${i}" aria-pressed="${i === nv}">${esc(l.v)}</button>`).join('')}</div>
<h2 style="margin-top:28px">${esc(n.title || x.v)}</h2><p class="dim" style="margin:8px 0 22px">${esc(x.v)}${nv ? '' : x.v === 'v' + D.version ? ', the latest version' : ', the latest version with new content'}${F.length ? `. ${plural(F.length, 'new enchantment')}${a ? ` with ${plural(a, 'animation')}` : ''}` : ''}.</p>
${F.length ? `<div class="newb">${F.map(i => newBook(E[i])).join('')}</div>` : ''}${n.md ? `<h2 class="mt" style="margin-bottom:16px">${F.length ? 'Also in ' + esc(x.v) : 'In this version'}</h2><div class="log">${md(n.md)}</div>` : ''}
${old.map(l => `<div class="row mt" style="justify-content:space-between;margin-bottom:16px"><h2>${esc(l.v)}: ${esc(l.news.title)}</h2><button data-nv="${NW.indexOf(l)}">See ${esc(l.v)}</button></div>${shop(l.news.fresh.map(i => E[i]))}`).join('')}`;
}, () => { $$('[data-nv]').forEach(b => b.onclick = () => { nv = +b.dataset.nv; tone('page'); body(); if (!b.closest('.tabs')) scrollTo(0, 0); }); const t = $('.tabs [aria-pressed=true]'); if (t) t.parentElement.scrollLeft = t.offsetLeft - 60; }];

/* ---------- admin commands: encrypted in data.js, opened here with the owner's key (AES-256-GCM, never stored) ---------- */
let adm = null;
const unlock = async word => {
  const A = D.adm, b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), C = crypto.subtle;
  const k = await C.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: b(A.s), iterations: A.n}, await C.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await C.decrypt({name: 'AES-GCM', iv: b(A.i)}, k, b(A.d))));
};
V.admin = ['Admin', 'Admin commands', () => 'Only for the owner of the server.', () => !D.adm ? '<p>There are no admin notes in this version.</p>' : adm
  ? `<div class="row"><button id="lk">Lock again</button></div>${adm.map(l => `<h2 class="mt" style="margin-bottom:16px">${esc(l.v)}</h2><div class="log">${md(l.md)}</div>`).join('')}`
  : `<form id="ak" class="ak"><label for="akw">Key</label><input id="akw" type="password" autocomplete="current-password" required><button>Open</button><p id="akm" role="alert" class="dim">These notes are encrypted.</p></form>`,
  () => {
    if ($('#lk')) $('#lk').onclick = () => { adm = null; body(); };
    if ($('#ak')) $('#ak').onsubmit = async e => {
      e.preventDefault(); const m = $('#akm'); m.textContent = 'Opening...';
      try { adm = await unlock($('#akw').value.trim()); tone('page'); if (view === 'admin') body(); } catch { m.textContent = 'That key does not open it.'; }
    };
  }];

/* ---------- routing ---------- */
let view = '', sub = 'fire';
const NAV = ['library', 'news', 'guide', 'anvil', 'animations', 'recipes', 'contracts', 'elements', 'rift', 'frostmas', 'titles', 'changelog'];
$('#nav').innerHTML = NAV.map(k => [k, V[k]]).map(([k, v]) => `<a href="#${k}" data-v="${k}">${v[0]}</a>`).join('');
$('#foot').innerHTML = `<p>Enchantments Expansion ${D.version}, for Minecraft 26.3. This wiki is generated from the datapack itself.</p><p>Fan-made. Not affiliated with Mojang or Microsoft.</p><p><a href="#admin">Admin</a></p>`;
const body = () => { if (!$('#fxd').open) Player.stop(); $('#app').innerHTML = `<div class="wrap">${V[view][3]()}</div>`; V[view][4]?.(); const t = $('.tabs [aria-current]'); if (t) t.parentElement.scrollLeft = t.offsetLeft - 60; };
function route() {
  let h = location.hash.slice(1), b = null; if (h.startsWith('b--')) { b = h.slice(3); h = 'anvil'; } if (el[h]) { sub = h; h = 'elements'; } if (!V[h]) h = 'library';
  const id = h === 'elements' ? sub : h, first = !view, same = view === h && h !== 'elements'; if ($('#dlg').open) $('#dlg').close(); if ($('#fxd').open) $('#fxd').close(); if (same && !b) return; const y = view === 'elements' && h === 'elements';
  view = h; if (h === 'anvil') { const r = dec(b || store.get('build', '') || EX[0][1]); if (r) [B, cur] = r; }
  $('#ht').textContent = h === 'elements' ? `${el[sub].name} and ${el[sub].phase2}` : V[h][1]; $('#hs').textContent = h === 'elements' ? el[sub].role : V[h][2]();
  document.body.style.background = TH[id]?.bg || ''; document.body.style.setProperty('--t', TH[id]?.c || 'var(--teal)');
  $('#hero').className = 'hero' + (h === 'library' ? '' : ' sm'); $('#hero').hidden = h === 'anvil' || h === 'animations'; if (!$('#hero').hidden) Scene.set(id);
  $$('#nav a').forEach(a => { const on = a.dataset.v === h; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on && !first) $('#nav').scrollTo({left: a.offsetLeft - 60}); });
  body(); if (!first && !y) scrollTo(0, 0); if (mot) decode($('#ht'));
}
document.addEventListener('click', e => { const x = e.target.closest('[data-fx]'); if (x) return theater(x.dataset.fx.split(' ')); if (e.target === $('#fxd')) $('#fxd').close(); const b = e.target.closest('[data-e]'); if (b) show(b.dataset.e); if (e.target === $('#dlg')) $('#dlg').close(); });
const sw = () => { $('#snd').setAttribute('aria-pressed', snd); $('#mot').setAttribute('aria-pressed', mot); document.documentElement.classList.toggle('calm', !mot); Scene.still = !mot; Scene.run(); };
$('#snd').onclick = () => { snd = !snd; store.set('snd', snd); sw(); tone('page'); toast(snd ? 'Sound on' : 'Sound off'); };
$('#mot').onclick = () => { mot = !mot; store.set('mot', mot); sw(); if (view === 'anvil') body(); toast(mot ? 'Motion on' : 'Motion off'); };
{ const i = new Image(); i.onload = () => $('#logo').getContext('2d').drawImage(i, 0, 0); i.src = cover('any', '#a35cff'); }
$('#fxd').addEventListener('close', () => { Player.stop(); if (view === 'animations') body(); }); Player.src = $('script[src^="player"]').getAttribute('src').replace('player', 'fx'); Scene.init($('#scene')); sw(); addEventListener('hashchange', route);
const hot = window.claude?.hot; hot?.snapshot?.(() => ({q, kindSel, srcSel, pq}));
const boot = d => { ({q = '', kindSel = '', srcSel = '', pq = ''} = d || {}); route(); }; hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
