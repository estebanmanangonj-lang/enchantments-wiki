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
const lum = h => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.substr(i, 2), 16) * [.3, .59, .11][k], 0), lit = c => { while (lum(c) < 135) c = mix(c, .15); return c; };
const TN = {fishing_rod: 'Fishing rod', chestplate: 'Chestplate'}, tn = t => TN[t] || t[0].toUpperCase() + t.slice(1);
const side = e => e.on.length > 8 ? 'any' : e.on.length === 4 && e.on[0] === 'helmet' ? 'chestplate' : e.on[0] || 'any';
const img = (e, a = '') => `<img src="${cover(side(e), col(e))}" alt="${a}">`;
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('ee.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ee.' + k, JSON.stringify(v)); } catch {} }};

/* spoilers: the game itself hides Mythics until one appears, and the last 3 abilities until the Ascension */
let open = new Set(store.get('open', [])), all = store.get('all', false);
const secret = e => src(e) === 'contract-mythic' || e.group === 'draconic', sealed = id => !all && !open.has(id), hid = e => secret(e) && sealed(e.id);
const reveal = id => { open.add(id); store.set('open', [...open]); };

/* sound and motion: see sound.js and motion.js */
let snd = store.get('snd', true), amb = store.get('amb', true), mot = store.get('mot', !matchMedia('(prefers-reduced-motion:reduce)').matches);
const tone = k => Sound.play(k), decode = Motion.decode, quiet = () => !mot; Motion.on = mot; Sound.set(snd, amb);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3400); };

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
  const once = n => n < 1; Player.onburst = (n, k) => once(k) && r.isConnected && Sound.burst(n); Player.onend = null;
  Player.play($('.fxs', r), id, {still: !mot, tint: FM[id].en ? mix(col(E[FM[id].en]), .15) : FM[id].a ? TINT[FM[id].a[0]] : TINT.animations, label: FM[id].name}).then(() => { $('.fxm', r).hidden = true; lab(); }).catch(() => $('.fxm', r).textContent = 'This browser could not load the 3D preview.');
}
const part = (m, i) => m.part ? m.part[0].toUpperCase() + m.part.slice(1) : m.name + (i ? ' ' + (i + 1) : '');
function theater(ids) { const d = $('#fxd'), pick = i => { $('.fxt', d).textContent = FM[ids[i]].name; $$('[data-n]', d).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); mount(d, ids[i]); };
  d.innerHTML = `<div class="fxw"><div class="row sp"><h2 class="fxt"></h2><button class="fxx">Close</button></div>${stage}${ids.length > 1 ? `<div class="tabs">${ids.map((x, i) => `<button data-n="${i}">${esc(ids.every(y => !FM[y].part) ? FM[x].name + ' ' + (i + 1) : FM[x].part ? part(FM[x]) : 'Main')}</button>`).join('')}</div>` : ''}</div>`;
  if (!d.open) { d.showModal(); tone('page'); } $$('[data-n]', d).forEach(b => b.onclick = () => pick(+b.dataset.n)); $('.fxx', d).onclick = () => d.close(); pick(0); }

/* ---------- library ---------- */
let q = '', kindSel = '', srcSel = '', shown = 60;
const card = (e, price = '') => { const h = hid(e); return `<button class="bk ${/mythic|draconic|legendary|riftborn|primordial/.test(src(e) + e.tier) ? 'sh' : ''} ${h ? 'sealed' : ''}" data-e="${e.id}" style="--t:${mix(col(e), .25)}" ${h ? `aria-label="Sealed ${tierName(e)} enchantment for ${esc(e.fits)}"` : ''}><span class="cov">${img(e)}</span><b>${esc(e.name)}</b><small>${esc(e.fits)}${e.max > 1 ? ', max ' + RN[e.max] : ''}</small><small class="tr">${price && typeof price === 'string' ? esc(price) : tierName(e)}</small>${q ? `<span class="d">${esc(e.desc)}</span>` : ''}</button>`; };
let order = []; // what the arrows inside a book walk through
function list() {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  const L = D.ench.filter(e => (!kindSel || e.on.includes(kindSel)) && (!srcSel || src(e) === srcSel) && (!w.length || !hid(e) && w.every(x => (e.name + ' ' + e.desc + ' ' + e.fits + ' ' + tierName(e) + ' ' + (e.catalyst || '')).toLowerCase().includes(x)))).sort((a, b) => w.length ? b.name.toLowerCase().startsWith(w[0]) - a.name.toLowerCase().startsWith(w[0]) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
  $('#cnt').textContent = `${L.length} ${L.length === 1 ? 'enchantment' : 'enchantments'}`; order = L.map(e => e.id);
  Motion.relist($('#shelf'), 'e', () => $('#shelf').innerHTML = L.slice(0, shown).map(e => card(e)).join('') || '<p class="none">No book matches. Try another word, or clear the item and source filters.</p>');
  $('#more').hidden = L.length <= shown; $('#more').textContent = `Show ${Math.min(60, L.length - shown)} more`;
}
const V = {};
V.library = ['Library', 'Enchantments Expansion', () => `${D.ench.length} enchantments for Minecraft 26.3. Version ${D.version}.`, () => `
<div class="find" id="find"><div class="tools"><div class="qw"><input id="q" type="search" placeholder="Search a name or an effect" aria-label="Search enchantments" value="${esc(q)}" enterkeyhint="search"><kbd>/</kbd></div>
<select id="src" aria-label="Source"><option value="">Every source</option>${Object.entries(TIER).map(([k, v]) => `<option value="${k}" ${k === srcSel ? 'selected' : ''}>${v[0]} (${D.ench.filter(e => src(e) === k).length})</option>`).join('')}</select>
<button id="seal" aria-pressed="${all}">${all ? 'Hide secrets' : 'Reveal secrets'}</button></div>
<div class="kinds" role="group" aria-label="Item">${['', ...Object.keys(ART).filter(t => t !== 'any')].map(t => `<button data-k="${t}" aria-pressed="${t === kindSel}" ${t ? `aria-label="${tn(t)}" title="${tn(t)}"` : ''}>${t ? `<img src="${icon(t)}" alt="">` : 'All'}</button>`).join('')}</div></div>
<p class="dim" id="cnt" role="status"></p><div class="shelf" id="shelf"></div><button id="more" class="pri"></button>`, r => {
  $('#q').oninput = e => { q = e.target.value; shown = 60; tone('type'); list(); }; $('#src').onchange = e => { srcSel = e.target.value; shown = 60; list(); };
  $$('.kinds button').forEach(b => b.onclick = () => { kindSel = b.dataset.k; shown = 60; $$('.kinds button').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); });
  $('#seal').onclick = () => { all = !all; store.set('all', all); if (!all) { open.clear(); store.set('open', []); } $('#seal').textContent = all ? 'Hide secrets' : 'Reveal secrets'; $('#seal').setAttribute('aria-pressed', all); tone(all ? 'seal' : 'page'); list(); if (all) $$('#shelf .bk[data-e]').filter(b => secret(E[b.dataset.e])).slice(0, 20).forEach(b => decode($('b', b))); };
  $('#more').onclick = () => { shown += 60; list(); }; list();
}];

/* ---------- one book ---------- */
const NID = {Courier: 'courier', 'Relic Seeker': 'relic-seeker', 'Elemental Sage': 'sages', Riftkeeper: 'riftkeeper', 'Rift Gate': 'riftkeeper'};
const lk = id => E[id] ? `<button class="lk" data-e="${id}">${esc(hid(E[id]) ? 'Sealed Mythic' : E[id].name)}</button>` : esc(id);
function how(e) {
  if (e.fusion) return `Drop both books on the ritual altar${e.group === 'frostmas' ? '' : ' with 15 levels'}: ${e.fusion.map(lk).join(' + ')}.`;
  if (e.contract) return `Contract Tome from <a href="#contracts">${esc(e.contract[0].toUpperCase() + e.contract.slice(1))} Hunter Contracts</a>. Drop the tome on the altar with the item.`;
  if (e.boss) return `Dropped by ${esc(e.boss)}.`;
  if (e.source) return `${esc(e.source)}${/Shards|Stamps/.test(e.source) ? ' from the shop of the ' + esc(e.npc) : ''}. <a href="#${NID[e.npc] || 'rift'}">${NID[e.npc] ? 'Visit the ' + esc(e.npc) : 'Quests and the Rift'}</a>`;
  if (e.group === 'frostmas') return `Wintertrader, during <a href="#frostmas">Frostmas</a>. Drop the book onto the item.`;
  if (e.group === 'draconic') return 'Forged on the altar with a book and the Dragon Egg, for 100 levels. Only one can exist, and it dies if its Dragon Heart is destroyed.';
  if (e.catalyst) return `Ritual altar: a Book + <b>${esc(e.catalyst)}</b>, with 5 levels.`;
  return e.lifted ? 'Found on loot, like any curse.' : '';
}
let gone = 0, from = null; // from: where the pressed book was, so it can fly out of there and back
const spot = id => { const c = $$(`#app [data-e="${id}"] img, #app img[data-e="${id}"]`)[0], r = c?.getBoundingClientRect(); return r?.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
function closeBook() { if (history.state?.book) history.back(); else { try { history.replaceState(null, '', '#' + (last || 'library')); } catch {} hideBook(); } }
function hideBook() {
  const d = $('#dlg'); if (!d.open || d.classList.contains('out')) return; tone('close'); Motion.flyBack($('.tome', d), spot(d.dataset.id)); document.title = titleOf(); Hero.wake();
  const end = () => { Motion.untome(); d.classList.remove('out'); d.close(); }; if (!mot) return end(); d.classList.add('out'); gone = setTimeout(end, 250);
}
function show(id, o = {}) { // o.first: the seal was just broken. o.step: moving between books. o.link: opened by its address
  const e = E[id], d = $('#dlg'); if (!e) return; const h = hid(e), cb = D.combos.filter(c => c.need.flat().includes(id)), ul = D.ultimates.filter(u => u.id === id), se = D.sets.find(s => s.id === id), into = D.ench.filter(x => x.fusion?.includes(id));
  const lv = e.group === 'core' && e.evolves && e.max > 1 ? `<div><h3>Levels</h3><div class="lv">${D.evolve.slice(0, e.max - 1).map(([a, b, c]) => `<b>${a}</b><span>${esc(b)}</span><span>${c} levels</span>`).join('')}</div></div>` : '';
  const fz = e.group === 'frostmas' ? (D.frost.info.Enchanting || '').match(new RegExp('^' + e.tier + ' (\\d+)/(\\d+)', 'im')) : null;
  const was = d.open && !d.classList.contains('out'), at = was ? null : from || spot(id); clearTimeout(gone); d.classList.remove('out'); d.dataset.id = id; d.style.setProperty('--t', mix(col(e), .25));
  const n = view === 'library' ? order.indexOf(id) : -1, near = k => n < 0 ? '' : order[n + k] || '';
  d.innerHTML = `<div class="bar">${n < 0 ? '' : `<button data-go="${near(-1)}" ${near(-1) ? '' : 'disabled'}>Previous</button><span class="dim">${n + 1} of ${order.length}</span><button data-go="${near(1)}" ${near(1) ? '' : 'disabled'}>Next</button>`}<i></i><button id="ln">Copy link</button><button id="cl">Close</button></div>
<div class="open"><div class="see">${Motion.tomeHTML(side(e), col(e))}</div>
<div class="say"><h2 class="${h ? 'rune' : ''}" id="dn">${esc(e.name)}</h2>
<div class="row who"><b class="tr">${tierName(e)}</b><span>${esc(e.fits)}${e.max > 1 ? ', up to level ' + RN[e.max] : ''}</span><span class="row t">${e.on.map(t => `<img src="${icon(t, mix(col(e), .25))}" alt="${tn(t)}" title="${tn(t)}">`).join('')}</span></div>
<p class="big ${h ? 'rune' : ''}" id="dd">${esc(e.desc)}</p>
<div class="row">${h ? `<button id="rv" class="pri">Break the seal</button>` : `${fxOf(m => m.en === id).length ? `<button class="wt pri" data-fx="${fxOf(m => m.en === id).join(' ')}">Watch it</button>` : ''}<button id="toanv">Put on the anvil</button>`}</div>
${h ? '<p class="dim">This one is a secret on the server too. Mythics stay sealed until a contract reveals them.</p>' : `<div class="facts">
<div><h3>How to get it</h3><p>${how(e)}</p></div>${e.evolves || e.lifted ? `<div><h3>${e.lifted ? 'How to lift it' : 'How it grows'}</h3><p>${esc(e.evolves || e.lifted)}</p></div>` : ''}${lv}
${fz ? `<div><h3>Levels</h3><div class="lv"><b>II</b><span>Frost Shards</span><span>${fz[1]}</span><b>III</b><span>Frost Shards</span><span>${fz[2]}</span></div></div>` : ''}
${ul.map(u => `<div><h3>Ultimate: ${esc(u.name)}</h3><p>${esc(u.text)}. Needs a Legendary item.</p></div>`).join('')}${se ? `<div><h3>Full set</h3><p>On all 4 armor pieces: ${esc(se.text)}.</p></div>` : ''}
${into.length ? `<div><h3>Fuses into</h3><div class="row">${into.map(x => lk(x.id)).join('')}</div></div>` : ''}
${cb.length ? `<div><h3>Combos</h3>${cb.map(c => `<p><b>${esc(c.name)}.</b> ${esc(c.text)}</p>`).join('')}</div>` : ''}${e.logs ? `<div><h3>History</h3><p>${e.since ? `New in ${esc(e.since)}` : ''}${e.logs.filter(v => v !== e.since).length ? `${e.since ? ', changed in ' : 'Changed in '}${e.logs.filter(v => v !== e.since).map(esc).join(', ')}` : ''}. <a href="#changelog">Changelog</a></p></div>` : ''}</div>`}</div></div>`;
  if (!was) { if (!d.open) d.showModal(); Hero.sleep(); tone('open'); } else if (o.step) tone('page'); d.scrollTop = 0; document.title = `${h ? 'Sealed book' : e.name}, Enchantments Expansion`;
  if (!o.link) try { history[history.state?.book || was ? 'replaceState' : 'pushState']({book: history.state?.book || !was}, '', '#book-' + id); } catch {}
  const T = $('.tome', d); Motion.tome(T); if (!o.first) Motion.fly(T, at); from = null; $('#cl').onclick = closeBook; $$('[data-go]', d).forEach(b => b.onclick = () => show(b.dataset.go, {step: 1}));
  $('#ln').onclick = async () => { const u = location.href.split('#')[0] + '#book-' + id; try { await navigator.clipboard.writeText(u); toast('Link copied.'); } catch { toast(u); } };
  if (h) $('#rv').onclick = () => { reveal(id); tone('seal'); Motion.shatter(T, mix(col(e), .25)); show(id, {first: 1}); refresh(); }; else { decode($('#dn')); if (o.first) decode($('#dd'), 1100); $('#toanv').onclick = () => { hideBook(); toAnvil(e); }; }
}
const refresh = () => { if (view === 'library') list(); else if (view === 'anvil') paint(); };

/* ---------- guide ---------- */
const rule = n => D.rules.find(r => r.name === n)?.text || '';
V.guide = ['Guide', 'How it works', () => 'Everything grows as you use it. Open the menu in game with /trigger ee.menu.', () => `
<h2>Evolve an enchantment</h2><p style="margin:12px 0 18px">Tables and anvils only give level I. Use the item until it says READY TO EVOLVE, then drop it on the ritual altar with the material while you have the levels. Each level needs far more use than the last.</p>
<div class="steps">${D.evolve.map(([a, b, c], i) => `<div style="--h:${26 + i * 24}"><b>${a}</b><span>${esc(b)}</span><span class="dim">${c} levels</span></div>`).join('')}</div>
<div class="grid2 mt">${['Ritual Altar', 'Legendary', 'Upgrade Paths', 'Titles & Stats', 'Trophies & Duels'].map(n => `<div class="tile"><h3>${n}</h3><p>${esc(rule(n))}</p></div>`).join('')}
<div class="tile"><h3>Slots</h3><p>Every item holds 3 enchantments from the pack, 4 on netherite. Each Enchanted Echo Shard adds one more. An item holds 1 Mythic, and up to 2 Prime Shards make room for 3.</p></div></div>
<h2 class="mt">Living items</h2><p style="margin:12px 0 18px">${esc(rule('Living Items'))}</p><div class="tile" ><p class="lore" id="vo"></p><p class="dim" id="vw"></p><div><button id="vb">Hear another</button></div></div>`, () => {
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
  if (view !== 'anvil') { try { history.replaceState(null, '', '#anvil'); } catch {} render('anvil'); }
  const K = Object.keys(PC), can = k => PC[k][1].some(t => e.on.includes(t));
  const k = e.on.includes(B[cur].t) ? cur : K.find(k => e.on.includes(B[k].t)) || K.find(k => can(k) && !B[k].e.length) || K.find(can);
  if (!e.on.includes(B[k].t)) { undo.push(JSON.stringify(B)); B[k].t = PC[k][1].find(t => e.on.includes(t)); B[k].e = B[k].e.filter(i => E[i].on.includes(B[k].t)); }
  cur = k; paint(); strike(e);
}
function strike(e) {
  const p = B[cur], w = why(e, p); if (w) { tone('no'); toast(w); return; }
  const before = combos().on.map(c => c.name); undo.push(JSON.stringify(B)); p.e.push(e.id); const fresh = combos().on.filter(c => !before.includes(c.name)); save(); paint(); Anv.hit(col(e), fresh.length); tone('clang'); if (fresh.length) { setTimeout(() => { tone('fuse'); Motion.shatter($('#stage'), mix(col(e), .25)); }, 200); toast('Combo: ' + fresh.map(c => c.name).join(', ')); }
}
const save = () => { store.set('build', enc()); last = enc() ? 'b--' + enc() : 'anvil'; try { history.replaceState(null, '', '#' + last); } catch {} };
V.anvil = ['Anvil', 'Build planner', () => 'Pick an item, then tap a book to strike it in. Combos light up across your whole gear.', () => `<div class="row" style="margin-bottom:28px"><span class="dim">Example builds</span>${EX.map((x, i) => `<button data-x="${i}">${x[0]}</button>`).join('')}</div>
<div class="anv"><div class="L stackv"><div class="gear" id="gear" role="group" aria-label="Gear"></div><div class="stage" id="stage"><canvas id="ac"></canvas></div><div class="row" id="opt"></div><div class="slots" id="slots"></div><div class="stackv" id="cmb"></div>
<div class="row"><button class="pri" id="cp">Copy build</button><button id="ud">Undo</button><button id="cr">Clear all</button></div><div class="tools" style="grid-template-columns:1fr auto"><input id="code" placeholder="Paste a build link or code" aria-label="Build link or code"><button id="ld">Load</button></div></div>
<div class="stackv" style="align-content:start"><input id="pq" type="search" aria-label="Search books that fit" value="${esc(pq)}"><div class="pick" id="pick"></div></div></div>`, () => {
  Anv.init($('#ac')); paint(); $$('[data-x]').forEach(b => b.onclick = () => load(EX[b.dataset.x][1]));
  $('#pq').oninput = e => { pq = e.target.value; tone('type'); books(); }; $('#ud').onclick = () => { if (!undo.length) return toast('Nothing to undo.'); B = JSON.parse(undo.pop()); save(); paint(); }; $('#cr').onclick = () => { undo.push(JSON.stringify(B)); B = blank(); save(); paint(); };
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
  Anv.item(p); books(); Motion.scan($('.anv .L'));
}
const Anv = (() => { // the anvil, the item on it, the hammer and the sparks
  let c, g, W, H, it = null, sp = [], ham = 0, raf = 0, n = 0, gl = 0;
  const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x | 0, y | 0, w, h); };
  function draw() {
    if (!c?.isConnected) { raf = 0; return; } const cx = W >> 1, y = H - 38; g.clearRect(0, 0, W, H);
    const q = g.createRadialGradient(cx, y - 14, 2, cx, y - 14, 85); q.addColorStop(0, n ? '#b58cff66' : '#ffb35c33'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, W, H); 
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
V.animations = ['Animations', 'Animations', () => '', () => `<div class="thea"><div class="fxw" id="fxv"><div class="row sp"><h1 class="fxt"></h1><span id="fxl"></span></div>${stage}<p class="dim">Drag to look around. These are the datapack's real blocks, keyframes and particles, and the sounds are the wiki's own.</p></div>
<div class="stackv" style="align-content:start"><div class="tools" style="grid-template-columns:1fr"><input id="fq" type="search" placeholder="Search ${FX.length} animations" aria-label="Search animations" value="${esc(fq)}"><select id="fcat" aria-label="Kind"><option value="">Every kind</option>${[...new Set(FX.map(m => m.cat))].map(c => `<option ${c === fcat ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="fxg" id="fxg"></div></div></div>`, () => {
  const pick = (i, scroll) => { const m = FM[i]; if (fxHid(m)) { if (m.en) show(m.en); else { sub = m.a[0]; location.hash = sub; } return; } fid = i; $('#fxv .fxt').textContent = m.name + (m.part ? ': ' + m.part : ''); decode($('#fxv .fxt'), 380); $('#fxl').innerHTML = m.en ? `<button data-e="${m.en}">Open its book</button>` : m.a ? `<a href="#${m.a[0]}">${el[m.a[0]].name} abilities</a>` : ''; mount($('#fxv'), i); $$('#fxg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === i)); if (scroll && innerWidth < 980) $('#fxv').scrollIntoView({block: 'start'}); };
  const paintL = () => { const w = fq.toLowerCase(), L = FX.filter(m => (!fcat || m.cat === fcat) && (!w || !fxHid(m) && (m.name + ' ' + (m.part || '') + ' ' + m.cat).toLowerCase().includes(w))); $('#fxg').innerHTML = L.map(m => `<button data-i="${m.id}" aria-pressed="${m.id === fid}" ${fxHid(m) ? 'aria-label="Sealed animation"' : ''}><span class="${fxHid(m) ? 'rune' : ''}">${esc(m.name)}</span>${m.part ? `<small>${esc(m.part)}</small>` : ''}</button>`).join('') || '<p class="dim">No animation matches that search.</p>'; $$('#fxg button').forEach(b => b.onclick = () => pick(b.dataset.i, 1)); };
  $('#fq').oninput = e => { fq = e.target.value; tone('type'); paintL(); }; $('#fcat').onchange = e => { fcat = e.target.value; paintL(); }; paintL(); pick(fid && !fxHid(FM[fid]) ? fid : HIT[0] || FX.find(m => !fxHid(m)).id);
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
V.elements = ['Elements', '', () => '', () => { const x = el[sub], ab = (a, i) => { const h = i > 2 && sealed(sub + i); return `<article class="${h ? 'sealed' : ''}"><h3 class="${h ? 'rune' : ''}">${esc(a.name)}</h3>${h ? `<p>Sealed until the Ascension, after your third rebirth.</p><div><button data-ab="${sub + i}">Break the seal</button></div>` : `<p>${esc(a.text)}</p><div class="kv">${a.stats.map(([k, v]) => `<span class="dim">${esc(k)}</span><b>${esc((([p, w]) => w ? p === w ? p : `${p}, ${w} in PvP` : p)(v.split(' / ')))}</b>`).join('')}</div>${watch(fxOf(m => m.a && m.a[0] === sub && m.a[1] === i))}`}</article>`; };
  return `<div class="tabs" style="margin-bottom:26px">${D.elements.map(e => `<a href="#${e.id}" ${e.id === sub ? 'aria-current="page"' : ''}>${e.name}</a>`).join('')}</div>
<div class="grid2"><div class="tile"><h3>${esc(x.weapon)}</h3><p><b>Weakness:</b> ${esc(x.weak)}</p><p>At the Ascension it becomes the <b>${esc(x.weapon2)}</b>, and ${x.name} becomes ${x.phase2}.</p></div><div class="tile"><h3>Controls</h3><p>F casts the selected ability. Shift + F switches to the next one. The weapon is unbreakable and soulbound.</p><p><b>XP bonus x1.5:</b> ${esc(x.bonus)}</p></div></div>
<h2 class="mt">Abilities</h2><p style="margin:10px 0 20px" class="dim">Values at level 100, before rebirth stars and boons.</p><div class="ab">${x.abilities.map(ab).join('')}</div>
<h2 class="mt" style="margin-bottom:20px">Passives</h2><div class="grid2">${x.passives.map(p => `<div class="tile"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div>`).join('')}</div>
<h2 class="mt" style="margin-bottom:20px">The three rebirths</h2><div class="grid2">${(x.trials || []).map((t, i) => `<div class="tile"><h3>${['Trial of Rebirth I', 'Trial of Rebirth II', 'Trial of Ascension'][i]}</h3><p>${esc(t)}</p></div>`).join('')}</div>
<p class="lore mt">${esc(x.lore[9 * (new Date().getDate() % 2)] || x.lore[0])}</p>`; }, () => $$('[data-ab]').forEach(b => b.onclick = () => { reveal(b.dataset.ab); tone('seal'); Motion.shatter(b, TINT[sub]); const i = +b.dataset.ab.slice(-1); body(); decode($$('.ab h3')[i]); decode($('p', $$('.ab article')[i])); })];

/* ---------- the NPCs: their stands in 3D at the top, what they ask and sell below ---------- */
const NP = D.npcs || [], np = Object.fromEntries(NP.map(n => [n.id, n])), RC = {Common: '#9be28c', Rare: '#6fb6ff', Epic: '#d08cff', Primordial: '#2ee6d6'}; NP.forEach(n => TINT[n.id] = lit(n.col));
const priced = L => `<div class="shelf">${L.map(i => card(E[i], E[i].source && /\d/.test(E[i].source) ? E[i].source : '')).join('')}</div>`, h2 = (t, p = '') => `<h2 class="mt">${t}</h2><p style="margin:10px 0 22px">${p}</p>`, npl = id => `<a href="#${id}">${esc(np[id]?.name || id)}</a>`;
V.npcs = ['NPCs', '', () => '', () => { const n = np[who], rows = (L, f) => `<div class="qst">${L.map(f).join('')}</div>`;
  return `<div class="faces" role="group" aria-label="NPC">${NP.map(x => `<a href="#${x.id}" style="--t:${TINT[x.id]}" ${x.id === who ? 'aria-current="page"' : ''}><img src="${npcFace(x.id)}" alt=""><span>${esc(x.name)}</span></a>`).join('')}</div>
<div class="grid2" style="margin-top:44px"><div class="tile"><h3>What ${n.sages ? 'they do' : n.id === 'relic-seeker' ? 'she does' : 'he does'}</h3><p>${esc(n.does)}</p>${n.note ? `<p>${esc(n.note)}</p>` : ''}</div><div class="tile"><h3>Where to find ${n.sages ? 'them' : n.id === 'relic-seeker' ? 'her' : 'him'}</h3><p>${esc(n.where)}</p></div>
${n.exp ? `<div class="tile"><h3>How to open it</h3><p>The server finishes the Expedition <b>${esc(n.exp)}</b> with the ${npl('bounty-master')}.</p><p>Then he gives you the Charter. ${esc(n.charter)}</p></div>` : ''}</div>
${n.sages ? `<h2 class="mt" style="margin-bottom:22px">The five Sages</h2><div class="ab">${n.sages.map(x => `<article style="--t:${lit(x.col)}"><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p><p class="dim">Weapon: ${esc(x.weapon)}</p><div><a class="btn" href="#${x.el}">See the abilities</a></div></article>`).join('')}</div>
<div class="grid2 mt">${n.services.map(([a, b]) => `<div class="tile"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div>` : ''}
${n.quests ? h2('Quests', `One at a time. ${n.sages ? 'Up to 3 a day. ' : ''}Epic quests also give a Rift Key.`) + rows(n.quests, ([a, b, c]) => `<div style="--t:${RC[a]}"><b>${esc(a)}</b><span>${esc(b)}</span><span class="dim">${esc(c)}</span></div>`) : ''}
${n.rifts ? h2('Rifts', 'Choose one with him, then step into the portal. <a href="#rift">Rules, corruptions and boons</a>') + `<div class="steps">${n.rifts.map((r, i) => `<div style="--h:${26 + i * 24}"><b>${parseInt(r.rooms)}</b><span>rooms, ${esc(r.name)}</span><span class="dim">${esc(r.cost)}</span></div>`).join('')}</div>` : ''}
${n.exps ? h2('Expeditions', 'Quests for the whole server, one after another. Everyone adds to the same goal, and each one opens an NPC. Named items are never taken.') + `<div class="exps">${n.exps.map(x => `<article style="--t:${TINT[x.opens]}"><a href="#${x.opens}"><img src="${npcFace(x.opens)}" alt=""></a><div><h3>${esc(x.name)}</h3><p class="dim">Opens ${npl(x.opens)}</p><p>${esc(x.line)}</p>${x.stages.map(([a, b]) => `<div class="st"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></article>`).join('')}</div>${h2('Contracts', `${D.contracts.length} hunts, one at a time. The reward is a Contract Tome with an enchantment you can't get any other way.`)}<a class="btn pri" href="#contracts">See every contract</a>` : ''}
${n.trades ? h2('Trades', `The whole server frees him together, with ${n.quests6} quests. <a href="#frostmas">See the Frostmas quests</a>`) + rows(n.trades.map(t => t.split(': ')), ([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`) : ''}
${n.shop?.length ? h2('Shop', n.cur ? `Paid with ${esc(n.cur)}${n.quests ? ', from the quests above' : ', from the Rifts'}.` : 'His winter books.') + (n.extra ? rows(n.extra, ([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`) + '<div style="height:40px"></div>' : '') + priced(n.shop) : ''}`; }, () => { const f = $('.faces'), a = $('[aria-current]', f); if (a) f.scrollLeft = a.offsetLeft - f.offsetLeft - (f.clientWidth - a.offsetWidth) / 2; }];

/* ---------- rift, frostmas ---------- */
const shop = L => `<div class="shelf">${L.map(e => card(e)).join('')}</div>`, by = f => D.ench.filter(f);
V.rift = ['Rift', 'The Rift and Primordials', () => 'Rooms, bosses and the rarest shop on the server.', () => `<h2>Rifts</h2><div class="steps" style="margin-top:20px">${D.rift.rifts.map((r, i) => `<div style="--h:${26 + i * 24};--t:${['#4be3d2', '#4fc3f7', '#8c7bff', '#b06cff'][i]}"><b>${parseInt(r.rooms)}</b><span>rooms, ${esc(r.name)}</span><span class="dim">${esc(r.cost)}</span></div>`).join('')}</div>
<div class="grid2 mt"><div class="tile"><h3>Rules</h3>${D.rift.rules.map(t => `<p>${esc(t)}</p>`).join('')}</div><div class="tile"><h3>Corruptions</h3><p class="dim">Each one adds 25% more Rift Shards. In Epic Rifts, from the third one on.</p>${D.rift.corruptions.map(c => `<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p>`).join('')}</div><div class="tile"><h3>Boons</h3><p class="dim">Treasure rooms let you pick 1 of 3.</p>${D.rift.boons.map(c => `<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p>`).join('')}</div></div>
<h2 class="mt" style="margin-bottom:16px">Riftborn enchantments</h2>${shop(by(e => e.group === 'riftborn'))}<h2 class="mt">Primordial enchantments</h2><p style="margin:10px 0 16px">One per item. They don't count toward the Mythic limit.</p>${shop(by(e => e.group === 'primordial'))}
<h2 class="mt" style="margin-bottom:16px">Quests</h2><div class="grid2">${D.quests.map(n => `<div class="tile"><h3>${esc(n.npc)}</h3>${n.list.map(([a, b, c]) => `<p><b>${esc(a)}.</b> ${esc(b)}<br><span class="dim">${esc(c)}</span></p>`).join('')}</div>`).join('')}</div>`];
V.frostmas = ['Frostmas', 'Frostmas', () => 'The Wintertrader is trapped in eternal ice. The whole server shares the quest to free him.', () => `<h2>The quest</h2><div class="steps" style="margin-top:20px">${D.frost.quests.map(([a, b], i) => `<div style="--h:${20 + i * 14}"><b>${i + 1}</b><span><b class="nm">${esc(a)}</b></span><span class="dim">${esc(b) || 'Melt the ice'}</span></div>`).join('')}</div>
<div class="grid2 mt">${Object.entries(D.frost.info).map(([k, v]) => `<div class="tile"><h3>${esc(k)}</h3>${v.replace(' Fusions are on the last pages.', '').split(/\n+/).map(t => `<p>${esc(t)}</p>`).join('')}</div>`).join('')}</div>
<h2 class="mt" style="margin-bottom:16px">Winter enchantments</h2>${shop(by(e => e.group === 'frostmas').sort((a, b) => ['normal', 'legendary', 'mythic', 'fusion'].indexOf(a.tier) - ['normal', 'legendary', 'mythic', 'fusion'].indexOf(b.tier)))}
<h2 class="mt" style="margin-bottom:22px">Frostmas fusions</h2>${fus(by(e => e.group === 'frostmas' && e.fusion))}<h2 class="mt" style="margin-bottom:22px">Frostmas combos</h2>${cob(D.combos.filter(c => c.frost))}`];

/* ---------- titles, changelog ---------- */
/* the title's own colours, each one light enough to read */
const grad = c => { const L = c.map(x => { while (lum(x) < 125) x = mix(x, .18); return x; }); return `linear-gradient(90deg,${[...L, ...L.slice(0, -1).reverse()].join(',')})`; };
V.titles = ['Titles', `${D.titles.length} titles`, () => 'Earn them, then equip one with /trigger ee.title so it shows in the player list.', () => `<div class="ttl">${D.titles.map(t => `<div><b style="--g:${grad(t.c)}">${esc(t.name)}</b><span class="dim">${esc(t.how)}</span></div>`).join('')}</div>`];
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
V.changelog = ['Changelog', 'Changelog', () => 'One book per version, the newest first.', () => { const L = D.logs.some(l => l.v === 'v' + D.version) ? D.logs : [{v: 'v' + D.version, md: ''}, ...D.logs], x = L[lg] || L[0], C = ['#8e2f3f', '#2f6f77', '#6a4a9c', '#a06a2a', '#39507f']; return `<div class="spines" role="group" aria-label="Version">${L.map((l, i) => `<button data-l="${i}" aria-pressed="${l === x}" style="--c:${C[i % 5]};--k:${(i * 37 % 5) * 7}px">${esc(l.v)}</button>`).join('')}</div>
<div class="log" style="margin-top:36px">${x.md ? md(x.md) : `<h2>${esc(x.v)}</h2><p>The notes for this version haven't been added yet.</p>`}</div>${x.ench?.length ? `<h2 class="mt" style="margin-bottom:16px">In this version</h2>${shop(x.ench.map(i => E[i]))}` : ''}`; }, () => $$('[data-l]').forEach(b => b.onclick = () => { const x = $('.spines').scrollLeft; lg = +b.dataset.l; tone('page'); body(); $('.spines').scrollLeft = x; })];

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
${old.map(l => `<div class="row sp mt" style="margin-bottom:16px"><h2>${esc(l.v)}: ${esc(l.news.title)}</h2><button data-nv="${NW.indexOf(l)}">See ${esc(l.v)}</button></div>${shop(l.news.fresh.map(i => E[i]))}`).join('')}`;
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

/* ---------- the stage at the top of a section: the datapack's animations, one after another ---------- */
const Hero = (() => {
  let L = [], i = 0, t0 = 0, held = !mot, key = '', live = false, token = 0; const box = $('#hero'), host = $('#hst'), cap = $('#hcap'), sg = $('#hsg'), BACK = {library: 'sages', rift: 'riftkeeper', frostmas: 'wintertrader', news: 'courier'};
  sg.innerHTML = NP.map(n => `<a href="#${n.id}" data-id="${n.id}" style="--t:${TINT[n.id]}">${esc(n.stand || n.name)}</a>`).join(''); const tag = Object.fromEntries($$('a', sg).map(a => [a.dataset.id, a]));
  const signs = L => { const w = box.clientWidth, h = box.clientHeight; for (const [id, x, y, v] of L) { const a = tag[id], k = v && x > .03 && x < .97 && y > (w < 960 ? .24 : .1) && y < .62; if (k) a.style.transform = `translate(${(x * w).toFixed(1)}px,${(y * h).toFixed(1)}px) translate(-50%,-100%)`; if (a.on !== k) { a.on = k; a.classList.toggle('on', k); a.tabIndex = k ? 0 : -1; } } };
  const shift = () => { const big = key === 'library', w = innerWidth; if (key === 'npcs') return w >= 900 || w > innerHeight * 1.3 ? [.34, .04] : [0, .26]; return w >= 900 || w > innerHeight * 1.3 ? [big ? .34 : .42, big ? .16 : .06] : [0, big ? .3 : .34]; };
  const link = m => m.en ? `<button class="lk" data-e="${m.en}">${esc(m.name)}</button>` : `<button class="lk" data-fx="${m.id}">${esc(m.name)}</button>`;
  function play() {
    const m = FM[L[i]], my = ++token; if (!m) return; t0 = performance.now(); const still = $('canvas', host); if (!still) host.classList.add('sw');
    setTimeout(() => { if (my !== token || !live) return; Player.play(host, m.id, {hero: 1, world: BACK[key] || (el[key] ? 'sages' : 1), signs: key === 'library' ? signs : null, still: !mot, tint: m.en ? mix(col(E[m.en]), .15) : TINT[key], shift: shift(), label: m.name}).then(() => { host.classList.remove('sw'); if (held && mot && !Player.paused) Player.toggle(); Player.onend = n => { if (!held && !Player.held && L.length > 1 && (n >= 2 || performance.now() - t0 > 7000)) { i = (i + 1) % L.length; play(); } }; }).catch(() => { box.classList.remove('stg'); Runes.show(TINT[key]); }); }, mot && !still ? 240 : 0);
    cap.innerHTML = `<span>${link(m)}</span>${L.length > 1 ? '<button id="hn">Next</button>' : ''}<button id="hp" aria-pressed="${held}">${held ? 'Play' : 'Pause'}</button>`; decode($('.lk', cap), 360);
    if ($('#hn')) $('#hn').onclick = () => { i = (i + 1) % L.length; tone('page'); play(); };
    $('#hp').onclick = () => { held = !held; if (!held === Player.paused) Player.toggle(); $('#hp').textContent = held ? 'Play' : 'Pause'; $('#hp').setAttribute('aria-pressed', held); };
  }
  function visit() { // the NPC page: the camera goes to the stand of the one you picked
    const i = NP.findIndex(n => n.id === who), go = k => NP[(i + k + NP.length) % NP.length]; if (!$('canvas', host)) host.classList.add('sw'); held = !mot;
    Player.place(host, who, {still: !mot, tint: TINT[who], shift: shift(), label: np[who].stand || np[who].name}).then(() => host.classList.remove('sw')).catch(() => { box.classList.remove('stg'); Runes.show(TINT[who]); });
    cap.innerHTML = `<a class="btn" href="#${go(-1).id}" aria-label="Previous: ${esc(go(-1).name)}">Previous</a><a class="btn" href="#${go(1).id}" aria-label="Next: ${esc(go(1).name)}">Next</a><button id="hp" aria-pressed="${held}">${held ? 'Play' : 'Pause'}</button>`;
    $('#hp').onclick = () => { held = !held; if (!held === Player.paused) Player.toggle(); $('#hp').textContent = held ? 'Play' : 'Pause'; $('#hp').setAttribute('aria-pressed', held); };
  }
  new IntersectionObserver(e => { if (live) Player.sleep(!e[0].isIntersecting); }).observe(box); addEventListener('resize', () => live && Player.shift(...shift()));
  return {set(k, v) { key = k; sg.hidden = k !== 'library'; if (k === 'npcs') { L = []; live = true; token++; box.classList.add('stg'); cap.hidden = false; Runes.show(null); return visit(); } L = (D.hero?.[k] || []).filter(x => FM[x] && !fxHid(FM[x])); live = L.length > 0 && v; token++; box.classList.toggle('stg', live); cap.hidden = !live; cap.innerHTML = ''; host.classList.add('sw'); if (live) { i = k === 'library' ? new Date().getDate() % Math.min(3, L.length) : 0; Runes.show(null); play(); } else Runes.show(v ? TINT[k] : null); },
    sleep() { if (live) Player.sleep(true); }, wake() { if (!live) return; if (!$('canvas', host)) key === 'npcs' ? visit() : play(); Player.sleep(box.getBoundingClientRect().bottom < 0); }, back() { if (live) key === 'npcs' ? visit() : play(); }, still() { held = !mot; if (live) key === 'npcs' ? visit() : play(); }};
})();

/* ---------- routing ---------- */
let view = '', sub = 'fire', who = NP[0]?.id, last = null, at = null;
const NAV = ['library', 'news', 'npcs', 'elements', 'anvil', 'animations', 'guide', 'recipes', 'contracts', 'rift', 'frostmas', 'titles', 'changelog'];
const ABOUT = {library: `All ${D.ench.length} enchantments`, news: `What v${D.version} and the last versions add`, npcs: 'Their stands, quests and shops', elements: '5 elements, their weapons and abilities', anvil: 'Plan your gear and find combos', animations: `${FX.length} animations from the game, in 3D`, guide: 'How enchantments grow', recipes: 'Fusions, combos and ultimates',
  contracts: `${D.contracts.length} hunts for the Bounty Master`, rift: 'Rooms, bosses and Primordials', frostmas: 'The winter event', titles: `${D.titles.length} titles and how to earn them`, changelog: `${D.logs.length} versions`};
const IC = {library: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z', elements: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 1-6 2-9.500z', anvil: 'M3 6h4v3a4 4 0 0 1-4-3zM7 5h14v2c-3 0-5 2-5 5h-5c0-2-2-3-4-3zM11 12v4M16 12v4M8 19c0-2 1.500-3 3-3h5c1.500 0 3 1 3 3z', animations: 'M5 4l14 8-14 8z', menu: 'M4 7h16M4 12h16M4 17h16'};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
$('#nav').innerHTML = NAV.slice(0, 6).map(k => `<a href="#${k}" data-v="${k}">${V[k][0]}</a>`).join('') + '<i></i>';
$('#dock').innerHTML = ['library', 'elements', 'anvil', 'animations'].map(k => `<a href="#${k}" data-v="${k}">${svg(k)}<span>${V[k][0]}</span></a>`).join('') + `<button data-menu>${svg('menu')}<span>Menu</span></button>`;
$('#foot').innerHTML = `<p>Enchantments Expansion ${D.version}, for Minecraft 26.3. This wiki is generated from the datapack itself.</p><p>Fan-made. Not affiliated with Mojang or Microsoft. <a href="#admin">Admin</a></p>`;
const titleOf = () => view === 'library' ? 'Enchantments Expansion wiki' : `${view === 'elements' ? el[sub].name : view === 'npcs' ? np[who].name : V[view][0]}, Enchantments Expansion wiki`;
const body = () => { if (view === 'animations' && !$('#fxd').open) Player.stop(); $('#app').innerHTML = `<div class="wrap v-${view}">${V[view][3]()}</div>`; V[view][4]?.(); const t = $('.tabs [aria-current]'); if (t) t.parentElement.scrollLeft = t.offsetLeft - 60; Motion.scan($('#app')); };
const mark = () => { for (const a of $$('#nav a,#dock a,#menu a')) a.dataset.v === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); const a = $('#nav [aria-current]'), i = $('#nav i'); i.style.opacity = a ? 1 : 0; if (a) i.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`; };
const read = h => { if (h.startsWith('b--')) return ['anvil', h.slice(3)]; if (el[h]) return ['elements', '', h]; if (np[h]) return ['npcs', '', h]; return [V[h] ? h : 'library', '']; };
function render(hash) {
  const [h, build, e] = read(hash), first = !view, tab = (view === 'elements' || view === 'npcs') && h === view, stay = tab && h === 'npcs'; view = h; last = hash || 'library'; if (e) h === 'npcs' ? who = e : sub = e;
  if (h === 'anvil') { const r = dec(build || store.get('build', '') || EX[0][1]); if (r) [B, cur] = r; }
  const id = h === 'elements' ? sub : h === 'npcs' ? who : h, head = h !== 'anvil' && h !== 'animations'; document.body.style.setProperty('--t', TINT[id] || TINT.library); document.title = titleOf();
  $('#ht').textContent = h === 'elements' ? `${el[sub].name} and ${el[sub].phase2}` : h === 'npcs' ? np[who].name : V[h][1]; $('#hs').textContent = h === 'elements' ? el[sub].role : h === 'npcs' ? np[who].line : V[h][2]();
  const nw = D.logs.find(l => l.news?.fresh.length); $('#hx').innerHTML = h === 'library' ? `<button class="pri" id="go">Browse the library</button>${nw ? `<a class="btn" href="#news">New in ${esc(nw.v)}</a>` : ''}${NP.length ? '<a class="btn" href="#npcs">Meet the NPCs</a>' : ''}` : ''; if ($('#go')) $('#go').onclick = () => { scrollTo({top: $('#find').getBoundingClientRect().top + scrollY - 90, behavior: mot ? 'smooth' : 'auto'}); };
  if (!stay) Player.stop(); $('#hero').className = 'hero' + (h === 'library' ? '' : h === 'npcs' ? ' sm np stg' : ' sm'); $('#hero').hidden = !head; if (!first) scrollTo({top: 0, behavior: stay && mot && scrollY < innerHeight ? 'smooth' : 'instant'}); Hero.set(h === 'npcs' ? h : id, head); body(); mark(); Sound.scene(id); if (stay) tone('nav'); if (head) decode($('#ht'), h === 'library' ? 900 : 620);
  if (!first && !tab) $('#app').focus({preventScroll: true});
}
function shut() { if ($('#fxd').open) $('#fxd').close(); if ($('#menu').open) menu(false); hideBook(); }
function route() {
  const h = location.hash.slice(1); if (h.startsWith('book-') && E[h.slice(5)]) { if (!view) render('library'); if ($('#menu').open) menu(false); if ($('#dlg').dataset.id !== h.slice(5) || !$('#dlg').open) show(h.slice(5), {link: 1}); return; }
  shut(); if ((h || 'library') === last) return; const go = () => { const n = location.hash.slice(1); render(n.startsWith('book-') ? last || 'library' : n); };
  if (!view) return go(); const [v, , e] = read(h); if (v === 'npcs' && view === v) return go(); Motion.wall(TINT[e || (v === 'elements' ? sub : v === 'npcs' ? who : v)] || TINT.library, go, at); at = null;
}

/* ---------- menu ---------- */
function menu(v) {
  const d = $('#menu'); if (!v) { if (!d.open) return; const end = () => { d.classList.remove('out'); d.close(); }; if (!mot) return end(); d.classList.add('out'); setTimeout(end, 200); return; }
  d.innerHTML = `<div class="bar"><i></i><button id="mx">Close</button></div><nav aria-label="All sections">${NAV.map((k, i) => `<a href="#${k}" data-v="${k}" style="--t:${TINT[k === 'elements' ? sub : k === 'npcs' ? who : k]};--i:${i}"><b>${V[k][0]}</b><small>${ABOUT[k]}</small></a>`).join('')}</nav>
<div class="set"><button role="switch" data-set="snd" aria-checked="${snd}">Sounds</button><button role="switch" data-set="amb" aria-checked="${amb}">Ambience</button><button role="switch" data-set="mot" aria-checked="${mot}">Motion</button></div>`;
  d.showModal(); tone('page'); mark(); $('#mx').onclick = () => { menu(false); tone('close'); }; $$('a', d).forEach(a => a.onclick = () => { if (a.getAttribute('href').slice(1) === last) menu(false); });
  $$('[data-set]', d).forEach(b => b.onclick = () => flip(b.dataset.set));
}
function flip(k) {
  if (k === 'snd') snd = !snd; else if (k === 'amb') { amb = !amb; if (amb) snd = true; } else mot = !mot; store.set('snd', snd); store.set('amb', amb); store.set('mot', mot); if (k !== 'mot' && !snd) tone('off'); sw(); if (k !== 'mot' && snd) tone(k === 'amb' && !amb ? 'off' : 'on');
  if (k === 'mot') { if (view === 'anvil' || view === 'animations') body(); Hero.still(); Runes.run(); } toast({snd: snd ? 'Sound on' : 'Sound off', amb: amb ? 'Ambience on' : 'Ambience off', mot: mot ? 'Motion on' : 'Motion off'}[k]);
}
const sw = () => { Sound.set(snd, amb); Motion.on = mot; document.documentElement.classList.toggle('calm', !mot); $('#snd').setAttribute('aria-pressed', snd); $('#snd').setAttribute('aria-label', snd ? 'Turn sound off' : 'Turn sound on'); $$('[data-set]').forEach(b => b.setAttribute('aria-checked', {snd, amb, mot}[b.dataset.set])); };
$('#snd').innerHTML = '<i></i><i></i><i></i><i></i>'; $('#snd').onclick = () => flip('snd');

document.addEventListener('click', e => { const m = e.target.closest('[data-menu]'); if (m) return menu(true); const x = e.target.closest('[data-fx]'); if (x) return theater(x.dataset.fx.split(' ')); if (e.target === $('#fxd')) $('#fxd').close(); const b = e.target.closest('[data-e]'); if (b) { const r = ($('img', b) || (b.tagName === 'IMG' ? b : null))?.getBoundingClientRect(); from = r || null; show(b.dataset.e, {step: $('#dlg').open}); } });
document.addEventListener('pointerdown', e => at = [e.clientX, e.clientY], true); addEventListener('hashchange', route);
document.addEventListener('keydown', e => { const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName); if (e.key === '/' && !typing && !$('dialog[open]')) { e.preventDefault(); if (view !== 'library') { location.hash = 'library'; setTimeout(() => $('#q')?.focus(), mot ? 420 : 50); } else $('#q').focus(); }
  if (!typing && $('#dlg').open && !$('#fxd').open && /^Arrow(Left|Right)$/.test(e.key)) { const b = $$('[data-go]', $('#dlg'))[e.key === 'ArrowRight' ? 1 : 0]; if (b && !b.disabled) b.click(); } });
$('#dlg').addEventListener('cancel', e => { e.preventDefault(); closeBook(); }); $('#menu').addEventListener('cancel', e => { e.preventDefault(); menu(false); tone('close'); });
$('#fxd').addEventListener('close', () => { Player.stop(); if (view === 'animations') body(); else if (!$('#dlg').open) Hero.back(); });
/* the title moves away as the page scrolls */
let sc = 0; const onscroll = () => { sc = 0; document.body.classList.toggle('down', scrollY > 30); if (mot && scrollY < innerHeight * 1.2) $('#hero').style.setProperty('--s', Math.min(1, scrollY / (innerHeight * .8)).toFixed(3)); }; addEventListener('scroll', () => sc ||= requestAnimationFrame(onscroll), {passive: true});
addEventListener('resize', mark); new ResizeObserver(mark).observe($('#nav a:last-of-type'));
{ const c = cover('any', '#a35cff'); $('#logo').src = c; const l = document.createElement('link'); l.rel = 'icon'; l.href = c; document.head.append(l); }
Player.src = $('script[src^="player"]').getAttribute('src').replace('player', 'fx'); Runes.init($('#runes')); sw(); route(); requestAnimationFrame(() => document.documentElement.classList.add('ready'));
}
