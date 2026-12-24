// Every sound is made here with Web Audio, there are no audio files: short effects, and a quiet ambience that follows the section.
const Sound = (() => {
  let ac, bus, fxBus, bedBus, verb, on = true, ambient = true, want = 'library', cur = null, hush = 0, made = 0, awake = false;
  const now = () => ac.currentTime, rnd = (a, b) => a + Math.random() * (b - a), any = L => L[Math.random() * L.length | 0];
  function wake() { // browsers only allow sound after a click, a tap or a key
    if (!on) return false;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; bus = ac.createGain(); bus.gain.value = .8; bus.connect(lim).connect(ac.destination);
      fxBus = ac.createGain(); fxBus.connect(bus); bedBus = ac.createGain(); bedBus.gain.value = .5; bedBus.connect(bus);
      const n = ac.sampleRate * 2.4 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
      verb = ac.createConvolver(); verb.buffer = b; const wet = ac.createGain(); wet.gain.value = .55; verb.connect(wet).connect(bus);
    }
    if (ac.state === 'suspended') ac.resume(); awake = true; return true;
  }
  /* one note: f Hz, d seconds, v volume, at start, to end pitch, w how much echo */
  function osc(f, d, v, {type = 'sine', at = 0, to = 0, w = 0, out = fxBus} = {}) {
    const t = now() + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(out); if (w) { const s = ac.createGain(); s.gain.value = w; a.connect(s).connect(verb); } o.start(t); o.stop(t + d + .02);
  }
  let white; const hiss = () => { if (white) return white; white = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const q = white.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; return white; };
  function noise(d, v, f, {type = 'bandpass', at = 0, to = 0, q = 1, w = 0, out = fxBus} = {}) {
    const t = now() + at, s = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = hiss(); l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + Math.min(.02, d / 4)); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l).connect(a).connect(out); if (w) { const g = ac.createGain(); g.gain.value = w; a.connect(g).connect(verb); } s.start(t, Math.random() * 2, d + .05);
  }
  const FX = {
    hover: () => osc(rnd(1500, 1750), .035, .012, {type: 'triangle'}),
    tap: () => { osc(620, .06, .06, {to: 430}); noise(.02, .05, 3200); },
    type: () => noise(.022, .05, rnd(2400, 3400), {q: 2}),
    page: () => { noise(.17, .16, 1500, {to: 4200}); noise(.05, .08, 700, {at: .1}); },
    open: () => { osc(96, .22, .2, {to: 58}); noise(.3, .13, 900, {to: 3800, at: .03}); [587, 880, 1175].forEach((f, i) => osc(f, .9, .035, {at: .1 + i * .07, w: .7})); },
    close: () => { noise(.15, .12, 3000, {to: 800}); osc(120, .16, .15, {to: 62, at: .07}); },
    nav: () => { noise(.55, .1, 240, {to: 2600, q: .8, w: .3}); for (let i = 0; i < 6; i++) osc(rnd(150, 240), .05, .04, {type: 'square', at: i * .055, to: 90}); },
    clang: () => { noise(.05, .3, 3800); [[523, .09], [1391, .07], [2217, .045], [3307, .03]].forEach(([f, v]) => osc(f, .8, v, {w: .35})); },
    fuse: () => [523, 659, 784, 1047, 1319].forEach((f, i) => osc(f, .7, .06, {type: 'triangle', at: i * .07, w: .6})),
    seal: () => { noise(.35, .2, 5200, {type: 'highpass', w: .4}); [2637, 2093, 1661, 1245].forEach((f, i) => osc(f * rnd(.98, 1.02), .5, .04, {at: i * .035, w: .6})); osc(70, .5, .22, {to: 38}); [440, 554, 659, 880, 1109].forEach((f, i) => osc(f, 1.1, .04, {at: .28 + i * .09, w: .9})); },
    on: () => { osc(523, .14, .06); osc(784, .2, .06, {at: .08, w: .4}); },
    off: () => osc(523, .16, .06, {to: 311}),
    no: () => osc(170, .16, .07, {type: 'square', to: 90})
  };
  function play(k) { if (k !== 'hover' && k !== 'type') made = 1; if (!on || !awake || !ac) return; const t = performance.now(); if ((k === 'hover' || k === 'type') && t - hush < 55) return; hush = t; FX[k]?.(); }
  /* the 3D animations: a soft thud or sparkle for each burst of particles */
  let lastBurst = 0;
  function burst(n) { if (!on || !awake || !ac) return; const t = performance.now(); if (t - lastBurst < 95) return; lastBurst = t; const v = Math.min(1, n / 40); noise(.1 + v * .3, .035 + v * .1, 500 + (1 - v) * 2400, {to: 220, w: .25}); if (v > .35) osc(95, .3, .13 * v, {to: 42}); else osc(any([880, 988, 1175, 1319, 1568]), .4, .018, {w: .6}); }

  /* ---- ambience: a chord, one kind of noise that breathes, and now and then a small detail ---- */
  const bell = L => () => osc(any(L), 3, .016, {w: 1, out: cur.g}), drop = () => { const f = rnd(700, 1300); osc(f, .14, .022, {to: f * 1.7, w: .9, out: cur.g}); }, crack = () => { for (let i = 0; i < 1 + Math.random() * 4; i++) noise(rnd(.008, .03), rnd(.03, .11), rnd(1200, 4200), {at: rnd(0, .3), q: 2, out: cur.g}); };
  const thunder = () => { noise(rnd(2, 3.6), .24, 160, {type: 'lowpass', to: 55, w: .5, out: cur.g}); };
  const BED = { // chord in Hz, chord volume, noise [filter, Hz, volume, breaths per second], detail, seconds between details
    library: [[73.4, 110, 164.8, 220], .02, ['lowpass', 240, .02, .05], bell([587, 659, 880, 988, 1175]), [3, 8]],
    anvil: [[65.4, 98, 130.8], .02, ['lowpass', 320, .045, .2], crack, [.4, 1.6]],
    animations: [[61.7, 92.5, 185], .02, ['lowpass', 180, .02, .05], bell([740, 988, 1480]), [6, 12]],
    contracts: [[73.4, 98, 146.8], .018, ['lowpass', 380, .04, .16], crack, [.6, 2.2]],
    earth: [[49, 73.4, 98], .034, ['lowpass', 110, .09, .06], drop, [2.5, 7]],
    fire: [[55, 82.4, 110], .024, ['lowpass', 420, .075, .3], crack, [.12, .6]],
    air: [[110, 164.8, 246.9], .013, ['bandpass', 620, .06, .09], bell([1175, 1319, 1760]), [5, 11]],
    water: [[65.4, 98, 146.8], .02, ['lowpass', 560, .075, .12], drop, [.7, 2.8]],
    lightning: [[58.3, 87.3, 116.5], .022, ['highpass', 2600, .013, .1], thunder, [6, 15]],
    rift: [[61.7, 65.4, 92.5, 138.6], .022, ['bandpass', 300, .05, .07], bell([466, 622, 932]), [3, 9]],
    frostmas: [[98, 146.8, 196, 293.7], .014, ['bandpass', 900, .035, .08], bell([1568, 1760, 1976, 2349, 2637]), [.9, 3.2]]
  };
  // each NPC has the sound of the place they live in
  BED.courier = [[87.3, 130.8, 196, 261.6], .015, ['bandpass', 700, .035, .11], bell([784, 1047, 1319]), [2, 6]]; BED['relic-seeker'] = [[58.3, 87.3, 116.5], .026, ['bandpass', 460, .055, .13], bell([349, 466, 523]), [4, 9]];
  BED.sages = [[65.4, 98, 130.8, 196], .024, ['lowpass', 300, .04, .08], bell([523, 659, 784, 1047]), [2, 5]]; BED.riftkeeper = BED.rift; BED['bounty-master'] = BED.contracts; BED.wintertrader = BED.frostmas; BED.npcs = BED.courier;
  function stop(b, s) { if (!b) return; clearTimeout(b.tm); const t = now(); b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, s / 3); setTimeout(() => { b.src.forEach(x => { try { x.stop(); } catch {} }); b.g.disconnect(); }, s * 1500); }
  function bed() {
    const k = BED[want] ? want : 'library', live = on && ambient && awake && !document.hidden; if (!ac || cur && live && cur.k === k) return; stop(cur, 1.4); cur = null; if (!live) return;
    const [ch, cv, [ft, ff, fv, fr], detail, [a, b]] = BED[k], g = ac.createGain(), src = [], t = now(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(bedBus);
    const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 520; soft.connect(g); const send = ac.createGain(); send.gain.value = .5; soft.connect(send).connect(verb);
    ch.forEach((f, i) => { for (const d of [-4, 5]) { const o = ac.createOscillator(), v = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d; v.gain.value = cv; l.frequency.value = rnd(.04, .13); m.gain.value = cv * .6; l.connect(m).connect(v.gain); o.connect(v).connect(soft); o.start(); l.start(); src.push(o, l); } });
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); s.buffer = hiss(); s.loop = true; fl.type = ft; fl.frequency.value = ff; v.gain.value = fv; l.frequency.value = fr; m.gain.value = fv * .55; l.connect(m).connect(v.gain); s.connect(fl).connect(v).connect(g); s.start(); l.start(); src.push(s, l);
    const me = cur = {k, g, src, tm: 0}, tickle = () => { me.tm = setTimeout(() => { if (cur !== me) return; detail(); tickle(); }, rnd(a, b) * 1000); }; tickle();
  }
  document.addEventListener('visibilitychange', bed);
  for (const e of ['click', 'pointerup', 'keydown']) addEventListener(e, () => { if (on && (!awake || ac?.state === 'suspended') && wake()) bed(); }, true);
  /* anything pressed without a sound of its own gets the tap */
  addEventListener('click', e => { made = 0; const b = e.target.closest?.('button,a,summary'); if (b) setTimeout(() => made || play('tap')); }, true);
  if (matchMedia('(hover:hover)').matches) document.addEventListener('pointerover', e => { const b = e.target.closest?.('button,a,select'); if (b && !b.contains(e.relatedTarget)) play('hover'); });
  return {play, burst, scene(k) { want = k; if (awake) bed(); }, get level() { return {on, ambient, state: ac?.state, bed: cur?.k}; }, get tap() { return ac && {ac, bus}; },
    set(s, a) { on = s; ambient = a; if (on && ac) { ac.resume(); awake = true; } if (ac) bed(); }};
})();
