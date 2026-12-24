// How the page moves. Everything follows the page's own scroll: nothing takes the wheel or the finger away from the reader.
const Motion = (() => {
  let on = true; const OUT = 'cubic-bezier(.2,.8,.2,1)', clamp = v => Math.max(0, Math.min(1, v));

  /* ---- scenes: a tall section with a pinned screen inside. Its function gets how far the reader is, from 0 to 1 ---- */
  let S = [], raf = 0;
  const read = s => { const r = s.el.getBoundingClientRect(), pin = s.el.firstElementChild, span = r.height - (s.free ? -innerHeight : pin.offsetHeight); s.near = r.bottom > -200 && r.top < innerHeight + 200; s.goal = clamp((s.free ? innerHeight - r.top : -r.top) / Math.max(1, span)); };
  function tick() { raf = 0; let busy = false; for (const s of S) { read(s); if (!s.near && s.met) { if (s.p !== s.goal) { s.p = s.was = s.goal; s.fn(s.p); } continue; } /* off the screen: straight to its first or last moment */ const d = s.goal - s.p; s.p = !on || Math.abs(d) < .0004 || !s.met ? s.goal : s.p + d * .16; if (!s.met || s.p !== s.was) { s.met = 1; s.was = s.p; s.fn(s.p); } if (s.p !== s.goal) busy = true; } if (busy) go(); }
  const go = () => raf ||= requestAnimationFrame(tick);
  function scene(el, fn, free) { S.push({el, fn, free, p: 0, was: -1}); go(); }
  /* the page scrolls to moment p of a scene */
  const jump = (el, p) => scrollTo({top: scrollY + el.getBoundingClientRect().top + p * (el.offsetHeight - el.firstElementChild.offsetHeight), behavior: on ? 'smooth' : 'auto'});
  addEventListener('scroll', go, {passive: true}); addEventListener('resize', go);

  /* ---- words ---- */
  function split(el) { // a sentence in single words. The whole sentence stays for screen readers
    if (el._w) return el._w; const s = el.textContent.trim(), a = document.createElement('span'); a.className = 'vh'; a.textContent = s; const b = document.createElement('span'); b.ariaHidden = 'true'; el._w = s.split(/\s+/).map(w => { const i = document.createElement('i'); i.textContent = w; b.append(i, ' '); return i; }); el.replaceChildren(a, b); el.classList.add('words'); return el._w;
  }
  const light = (el, p) => { const W = split(el), n = W.length; W.forEach((w, i) => w.style.opacity = (.16 + .84 * clamp(p * (n + 5) - i * 1 - 0) ).toFixed(3)); };
  function decode(el, ms = 520) { if (!on || !el) return; el.getAnimations().forEach(a => a.cancel()); el.animate([{opacity: 0, transform: 'translateY(.35em)', filter: 'blur(8px)'}, {opacity: 1, transform: 'none', filter: 'blur(0)'}], {duration: Math.max(420, ms), easing: OUT}); }

  /* ---- things arrive the first time they are seen ---- */
  const KIND = '.rise,.bk,.tile,.steps>div,.fu,.co,.note,.ab article,.ttl>div,.newb article,.log>*,.wrap h2,.qst>div,.exps article';
  const io = new IntersectionObserver(L => { let i = 0; for (const x of L) if (x.isIntersecting) { io.unobserve(x.target); x.target.style.setProperty('--i', Math.min(i++, 10)); x.target.classList.add('in'); } }, {rootMargin: '0px 0px -7% 0px', threshold: .01});
  function scan(root) { if (!on || !root) return; for (const e of root.querySelectorAll(KIND)) if (!e.classList.contains('rv')) { const r = e.getBoundingClientRect(); e.classList.add('rv'); if (r.height && r.bottom < 0) e.classList.add('in'); else io.observe(e); } }

  /* a filtered list: what stays slides to its new place, what is new fades in */
  function relist(box, key, fill) {
    const old = new Map(); if (on) for (const e of box.children) { const r = e.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) old.set(e.dataset[key], r); }
    fill(); if (!on) return; if (!old.size) return scan(box.parentElement); let n = 0; const all = [...box.children].map(e => [e, e.getBoundingClientRect()]);
    for (const [e, r] of all) { const o = old.get(e.dataset[key]); if (r.top > innerHeight + 100) { e.classList.add('rv'); io.observe(e); continue; }
      if (o) { if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) e.animate([{transform: `translate(${o.left - r.left}px,${o.top - r.top}px)`}, {transform: 'none'}], {duration: 420, easing: OUT}); }
      else e.animate([{opacity: 0, transform: 'scale(.94)'}, {opacity: 1, transform: 'none'}], {duration: 320, delay: Math.min(n++, 10) * 16, easing: OUT, fill: 'backwards'}); }
  }

  /* ---- from one section to the next: the old one fades, the new one rises ---- */
  let vt = null;
  function swap(fn) { if (!on || document.hidden) return fn(); if (document.startViewTransition) { vt?.skipTransition(); vt = document.startViewTransition(fn); vt.finished.catch(() => {}).finally(() => vt = null); vt.ready.catch(() => {}); return; } fn(); document.getElementById('app').animate([{opacity: 0, transform: 'translateY(16px)'}, {opacity: 1, transform: 'none'}], {duration: 420, easing: OUT}); }

  /* a box travels from its place on the shelf to its place in the open sheet, and back */
  const path = (r, o) => `translate(${o.left + o.width / 2 - r.left - r.width / 2}px,${o.top + o.height / 2 - r.top - r.height / 2}px) scale(${o.height / r.height})`;
  function fly(el, from) { if (!on || !el) return; const r = el.getBoundingClientRect(); if (!r.width) return; el.animate(from?.width ? [{transform: path(r, {...from, left: from.left, top: from.top, width: from.width, height: from.height * 1.25})}, {transform: 'none'}] : [{opacity: 0, transform: 'scale(.86)'}, {opacity: 1, transform: 'none'}], {duration: 720, easing: 'cubic-bezier(.22,1,.3,1)'}); }

  /* a ring of light and sparks that leave from the middle of something */
  function burst(el, col) {
    if (!on || !el) return; const r = el.getBoundingClientRect(), box = document.createElement('div'); box.className = 'burst'; box.ariaHidden = 'true'; box.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--c:${col}`; (el.closest('dialog') || document.body).append(box);
    const ring = document.createElement('b'); box.append(ring); ring.animate([{transform: 'translate(-50%,-50%) scale(.1)', opacity: .9}, {transform: 'translate(-50%,-50%) scale(1)', opacity: 0}], {duration: 900, easing: OUT, fill: 'both'});
    for (let i = 0; i < 26; i++) { const s = document.createElement('i'), a = Math.random() * 6.283, d = 90 + Math.random() * Math.min(innerWidth, 620) * .42; box.append(s); s.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(0)`, opacity: .4}], {duration: 700 + Math.random() * 600, easing: OUT, fill: 'both'}); }
    setTimeout(() => box.remove(), 1400);
  }
  /* heavy work waits for the change of section to finish, so it never freezes halfway */
  const calmed = () => vt ? Promise.race([vt.finished.catch(() => {}), new Promise(r => setTimeout(r, 900))]) : Promise.resolve();
  return {calmed, scene, jump, light, split, decode, scan, relist, swap, fly, burst, clear() { S = []; }, poke: go, get on() { return on; }, set on(v) { on = v; for (const s of S) s.met = 0; go(); }};
})();
