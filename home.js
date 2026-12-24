// The front page: nine scenes that follow the scroll. `h` holds what wiki.js lends: books, names, links and the current settings.
const Home = (() => {
  const clamp = v => Math.max(0, Math.min(1, v)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], num = n => NUM[n] || n;
  let h, D, act = -1, cur = -1, kind = 'sword', alive = 0;

  const acts = () => (D.hero.home || []).filter(i => h.FM[i] && !h.fxHid(h.FM[i])).slice(0, 4);
  function about(m) { // what an animation belongs to, in the game's own words
    if (m.en && h.E[m.en]) return h.E[m.en].desc; if (m.u) { const u = D.ultimates.find(x => x.id === m.u); if (u) return u.text[0].toUpperCase() + u.text.slice(1) + '.'; } if (m.a) return h.el[m.a[0]].abilities[m.a[1]].text; return '';
  }
  function html(lend) {
    h = lend; D = h.D; const {esc} = h, A = acts(), nw = D.logs.find(l => l.news?.fresh.length), N = D.npcs || [];
    return `<div class="film scene" id="film"><div class="pin dark"><div class="sh3" id="fst"></div><div class="veil0" id="fveil"></div>
<div class="beat b0"><h1>Enchantments Expansion</h1><p>${D.ench.length} enchantments for Minecraft 26.3.</p><div class="row mid"><a class="btn pri" href="#library">Browse the library</a>${nw ? `<a class="btn" href="#news">New in ${esc(nw.v)}</a>` : ''}</div></div>
<div class="beat b1"><h2>It grows as you use it.</h2><p>Tables and anvils only give level I. Keep using the item until it says READY TO EVOLVE.</p></div>
<div class="beat b2" id="lvl"><h2>Level I</h2><p>From a table or an anvil.</p></div></div></div>

<section class="say scene" id="say"><div class="pin"><p class="huge" id="sayt">Fuse two books into something new. Line up combos across your gear. Max out three enchantments on one item and it turns Legendary, wakes its ultimates, and starts to talk back.</p></div></section>

<section class="cine scene" id="cine" style="--n:${A.length}"><div class="pin"><div class="cbox dark" id="cbox"><div class="sh3" id="cst"></div><div class="ctop"><h2>${D.fx.length} animations, straight from the game.</h2></div>
<div class="cbot"><div id="cap"><h3></h3><p></p></div><div class="row"><div class="dots" role="group" aria-label="Animation">${A.map((i, k) => `<button data-act="${k}" aria-label="${esc(h.FM[i].name)}"><i></i></button>`).join('')}</div><a class="btn" href="#animations">Watch them all</a></div></div></div></div></section>

<section class="elem scene" id="elem"><div class="pin dark"><canvas id="field" aria-hidden="true"></canvas><div class="ein"><h2>Five elements.<br>You choose one.</h2><div class="enames" role="group" aria-label="Element">${D.elements.map((e, i) => `<button data-el="${i}" style="--t:${TINT[e.id]}">${esc(e.name)}</button>`).join('')}</div><div class="eabout" id="eab" aria-live="polite"></div></div></div></section>

<section class="plan wide" id="plan"><div class="ptext"><h2 class="rise">Plan the whole set before you craft it.</h2><p class="rise">Pick an item, strike books into it, and see which combos light up across your gear.</p><div class="kinds rise" role="group" aria-label="Item">${KINDS.map(k => `<button data-kind="${k}" aria-pressed="${k === kind}" aria-label="${h.tn(k)}" title="${h.tn(k)}">${icon(k)}</button>`).join('')}</div><p class="count rise" id="pcount" aria-live="polite"></p><div class="rise"><button class="pri" id="pgo">Open the planner</button></div></div><div class="pst dark rise"><div class="sh3" id="pst"></div></div></section>

${N.length ? `<section class="folk" id="folk"><div class="wide row sp"><h2 class="rise">${num(N.length)} ${N.length === 1 ? 'trader' : 'people'} worth meeting.</h2><div class="row arrows"><button data-go="-1" aria-label="Back">${h.svg('left')}</button><button data-go="1" aria-label="Forward">${h.svg('right')}</button></div></div>
<div class="rail" id="rail" tabindex="0" aria-label="NPCs">${N.map(n => `<a class="fcard dark" href="#${n.id}" style="--t:${TINT[n.id]}"><canvas data-npc="${n.id}" width="720" height="920" aria-hidden="true"></canvas><span><b>${esc(n.name)}</b>${esc(n.does)}</span></a>`).join('')}</div></section>` : ''}

${nw ? `<section class="fresh wide" id="fresh"><h2 class="rise">New in ${esc(nw.v)}</h2><div class="fbooks ${nw.news.fresh.length === 1 ? 'one' : ''}">${nw.news.fresh.slice(0, 8).map(i => h.newBook(h.E[i])).join('')}</div><div class="rise"><a class="btn" href="#news">Everything in ${esc(nw.v)}</a></div></section>` : ''}

<section class="more wide"><h2 class="rise">Keep exploring.</h2><nav aria-label="More sections">${['rift', 'contracts', 'recipes', 'frostmas', 'guide', 'titles'].map(k => `<a class="rise" href="#${k}" style="--t:${TINT[k]}"><b>${h.name(k)}</b><span>${h.ABOUT[k]}</span>${h.svg('right')}</a>`).join('')}</nav></section>

<section class="ask wide"><h2 class="rise">Find the one you need.</h2><form id="hf" class="rise" role="search"><input id="hq" type="search" placeholder="Try fire, arrows or speed" aria-label="Search enchantments" enterkeyhint="search" autocomplete="off"><button class="pri">Search</button></form><div id="hr" class="hres" aria-live="polite"></div></section>`;
  }

  /* one renderer for the book of the opening and the item of the planner: it goes to the one on screen */
  const studio = (fn, host) => { const me = alive; Studio.get('page').then(s => { if (me === alive && host.isConnected) fn(s); }).catch(() => host.classList.add('no3d')); };
  function start() {
    alive++; act = cur = -1; const calm = !Motion.on, film = $('#film'), fst = $('#fst'), beats = $$('.beat', film), lvl = $('#lvl'), LV = [['Level I', 'From a table or an anvil.'], ...D.evolve.map(([a, b, c]) => ['Level ' + a, `${b} and ${c} levels, on the altar.`])]; let lv = 0, P = 0, S = null;
    fst.innerHTML = `<img class="poster" src="${cover('any', '#a78bfa')}" alt="">`;
    const say = (el, o, y = 0) => { el.style.opacity = o; el.style.transform = `translateY(${y}px)`; el.style.visibility = o < .02 ? 'hidden' : 'visible'; }, tri = (p, a, b, c, d) => p < a ? 0 : p < b ? (p - a) / (b - a) : p < c ? 1 : p < d ? 1 - (p - c) / (d - c) : 0;
    Motion.scene(film, p => { P = p = calm ? .84 : p; if (S?.host === fst) S.film(p); else if (S && p < 1) S.show(fst, {film: 1, p, jump: 1, calm, color: '#8f6bff'}); if (calm) return; // without motion the three texts are simply there
      say(beats[0], tri(p, -2, -1, .03, .1), -p * 900); const b = tri(p, .13, .18, .29, .35); say(beats[1], b, (1 - b) * (p < .24 ? 40 : -40)); const c = tri(p, .47, .52, .86, .91); say(lvl, c, 0); const k = Math.max(0, Math.min(4, Math.round((p - .5) / .34 * 4 - .12))); if (k !== lv) { lv = k; const [a, d] = LV[k]; $('h2', lvl).textContent = a; $('p', lvl).textContent = d; Motion.decode($('h2', lvl), 380); Motion.decode($('p', lvl), 460); }
      $('#fveil').style.opacity = clamp((p - .9) / .1); });
    requestAnimationFrame(() => setTimeout(() => studio(s => { S = s; if ($('#plan').getBoundingClientRect().top > innerHeight) s.show(fst, {film: 1, p: P, jump: 1, calm, color: '#8f6bff'}); setTimeout(() => s.warm(), 60); }, fst), 30)); const me = alive; setTimeout(() => { if (me === alive) try { Player.warm(); setTimeout(() => { const c = document.createElement('canvas'); c.width = c.height = 48; if (me === alive && act < 0 && D.npcs?.length) try { Player.snap(D.npcs[0].id, c); } catch {} }, 900); } catch {} }, 700);

    Motion.split($('#sayt')); Motion.scene($('#say'), p => Motion.light($('#sayt'), calm ? 1 : clamp(p * 1.25)));

    /* the reader moves the animations with the scroll */
    const A = acts(), box = $('#cbox'), cst = $('#cst'), dots = $$('[data-act]'); let q = 0, stop = 0;
    const show = k => { if (k === act || !A[k]) return; act = k; const m = h.FM[A[k]], my = ++stop; $('#cap h3').textContent = m.name; $('#cap p').textContent = about(m); Motion.decode($('#cap h3'), 400); Motion.decode($('#cap p'), 520); dots.forEach((d, i) => d.setAttribute('aria-pressed', i === k)); Player.play(cst, m.id, {still: 1, hero: 1, tint: h.tintOf(m), shift: [0, .02], label: m.name}).then(() => { if (my === stop) Player.scrub(q, q * 1.1); }).catch(() => cst.classList.add('no3d')); };
    if (A.length) Motion.scene($('#cine'), p => { const intro = clamp(p / .1), z = (p - .06) / .94 * A.length, k = Math.max(0, Math.min(A.length - 1, Math.floor(z))); if (!calm) { box.style.setProperty('--z', intro.toFixed(3)); $('.ctop').style.opacity = 1 - clamp((p - .11) / .05); } q = calm ? .5 : clamp(z - k); if (p <= 0 && act < 0) return; if (calm && act < 0) return show(0); if (!calm && act !== k) return show(k); dots.forEach((d, i) => d.style.setProperty('--q', i < k ? 1 : i > k ? 0 : q)); Player.scrub(q, q * 1.1); });
    if (A.length) { const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect(); if (act < 0) show(0); }, {rootMargin: '90% 0px'}); io.observe($('#cine')); }
    dots.forEach(d => d.onclick = () => calm ? show(+d.dataset.act) : Motion.jump($('#cine'), .06 + (+d.dataset.act + .45) / A.length * .94)); Home.back = () => { act = -1; show(Math.max(0, dots.findIndex(d => d.getAttribute('aria-pressed') === 'true'))); };

    /* five weathers */
    Field.start($('#field'), calm); const EL = $$('[data-el]'), pick = i => { if (i === cur) return; cur = i; const e = D.elements[i]; EL.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#elem').style.setProperty('--t', TINT[e.id]); $('#eab').innerHTML = `<p>${h.esc(e.role)}</p><a class="btn" href="#${e.id}">See the ${h.esc(e.name)} abilities</a>`; Motion.decode($('#eab'), 420); }, order = D.elements.map(e => Math.max(0, Field.ORDER.indexOf(e.id)));
    Motion.scene($('#elem'), p => { if (calm) { if (cur < 0) { pick(0); Field.to(order[0]); } return; } const n = EL.length, z = Math.min(n - 1, Math.max(0, p * n - .5)), i = Math.min(n - 1, Math.floor(p * n)); pick(i); const a = Math.floor(z), f = clamp((z - a - .3) / .4); Field.to(order[a] + (order[Math.min(n - 1, a + 1)] - order[a]) * f); });
    EL.forEach(b => b.onclick = () => { const i = +b.dataset.el; if (calm) { pick(i); Field.to(order[i]); } else Motion.jump($('#elem'), (i + .5) / EL.length); });

    /* the planner */
    const pst = $('#pst'), count = () => { const n = D.ench.filter(e => e.on.includes(kind)).length; $('#pcount').innerHTML = `<b>${n}</b> enchantments fit ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${h.tn(kind).toLowerCase()}.`; }, piece = () => S && S.show(pst, {item: kind, color: '#ffb35c', calm}); count(); pst.innerHTML = `<div class="poster">${icon(kind)}</div>`;
    Motion.scene($('#plan'), p => { if (S && p > .02 && p < .98 && S.host !== pst && film.getBoundingClientRect().bottom < 0) piece(); }, true);
    $$('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; $$('[data-kind]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.poster', pst).innerHTML = icon(kind); count(); piece(); }); $('#pgo').onclick = () => h.plan(kind);

    /* photos of the stands, taken when they are about to be seen */
    const rail = $('#rail'); if (rail) { const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect(); const L = $$('canvas', rail), next = () => { const c = L.shift(); if (!c?.isConnected) return; try { Player.snap(c.dataset.npc, c); c.classList.add('ok'); } catch {} setTimeout(next, 120); }; next(); }, {rootMargin: '70% 0px'}); io.observe(rail);
      const A = $$('.arrows button'), ends = () => { A[0].disabled = rail.scrollLeft < 8; A[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; }; rail.addEventListener('scroll', ends, {passive: true}); ends(); A.forEach(b => b.onclick = () => rail.scrollBy({left: b.dataset.go * ($('.fcard', rail).offsetWidth + 20), behavior: calm ? 'auto' : 'smooth'})); }

    const hq = $('#hq'), res = () => { const w = hq.value.trim(); $('#hr').innerHTML = w ? h.find(w).slice(0, 5).map(e => `<button data-e="${e.id}">${h.img(e)}<span><b>${h.esc(e.name)}</b>${h.esc(e.desc)}</span></button>`).join('') || '<p>No book matches. Try another word.</p>' : ''; }; hq.oninput = res; $('#hf').onsubmit = e => { e.preventDefault(); h.search(hq.value.trim()); };
  }
  /* the bar goes dark while a black scene is under it */
  const night = () => { const f = $('#film'); if (!f) return; const under = (e, a = 0, b = 0) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.top + a < 26 && r.bottom - b > 26; }; const C = document.body.classList, h = innerHeight, over = (e, y) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.top < y && r.bottom > y; }; C.toggle('night', under(f, 0, Motion.on ? h * 1.12 : 0) || under($('#cine'), h * .27) || under($('#elem'))); C.toggle('nightd', over(f, h - 50) && f.getBoundingClientRect().bottom > h * 1.1 || under($('#cine'), h * .27) && over($('#cine'), h - 50) || over($('#elem'), h - 50)); };
  addEventListener('scroll', night, {passive: true});
  return {html, start() { start(); night(); }, back() {}, end() { alive++; Field.stop(); document.body.classList.remove('night', 'nightd'); }};
})();
