/* Introduction module: scroll-driven charcoal writing, ink-spill quotes, page-turn from the hero. */
(() => {
  const intro = document.getElementById('introduction');
  if (!intro) return;
  const hero = document.querySelector('.hero');
  const home = document.getElementById('v-home');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:760px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  /* ---------- 1. split text into reveal units ---------- */
  const items = [];
  intro.querySelectorAll('[data-reveal]').forEach(el => {
    const letters = el.dataset.reveal === 'letters';
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    const units = [];
    words.forEach((w, i) => {
      if (i) el.appendChild(document.createTextNode(' '));
      if (letters) {
        const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
        [...w].forEach(ch => {
          if (/[.,’']/.test(ch) && wd.lastChild) { wd.lastChild.textContent += ch; return; }   // keep punctuation with its letter
          const s = document.createElement('span'); s.className = 'u z'; s.textContent = ch; wd.appendChild(s); units.push(s);
        });
        el.appendChild(wd);
      } else {
        const s = document.createElement('span'); s.className = 'u z'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
        el.appendChild(s); units.push(s);
      }
    });
    items.push({el, units, letters, span: letters ? 5 : 2.6, cur: 0, target: 0, last: new Float32Array(units.length).fill(-1)});
  });

  /* ---------- 2. closing signature (same mask paths as the hero, drawn by scroll) ---------- */
  const heroSig = document.getElementById('sig');
  let sig = null;
  if (heroSig) {
    const slot = document.getElementById('iSigSlot');
    slot.outerHTML = heroSig.outerHTML.replace('id="sig"', 'id="iSig"').replace(/sigMask/g, 'sigMask2')
      .replace('class="sig"', 'class="sig i-sig"').replace('role="img" aria-label="Dhrovya"', 'aria-hidden="true" focusable="false"');
    const svg = document.getElementById('iSig');
    const paths = [...svg.querySelectorAll('mask path')];
    const lens = paths.map(p => +p.dataset.len), total = lens.reduce((a, b) => a + b, 0);
    sig = {el: svg, img: svg.querySelector('image'), paths, lens, total, cur: 0, target: 0, last: -1};
  }

  function paintUnits(it) {
    const n = it.units.length, p = it.cur;
    for (let i = 0; i < n; i++) {
      let v = clamp((p * (n + it.span) - i) / it.span);
      v = Math.round(v * 200) / 200;
      if (v === it.last[i]) continue;
      it.last[i] = v;
      const u = it.units[i];
      if (v <= 0) { u.className = 'u z'; }
      else if (v >= 1) { u.className = 'u d'; }
      else { u.className = 'u'; u.style.setProperty('--p', v); }
    }
  }
  function paintSig() {
    const p = sig.cur; if (Math.abs(p - sig.last) < .0005) return; sig.last = p;
    let acc = 0;
    sig.paths.forEach((path, i) => {
      const local = clamp((p * sig.total - acc) / sig.lens[i]); acc += sig.lens[i];
      path.style.visibility = local > 0 ? 'visible' : 'hidden';
      path.style.strokeDashoffset = 1 - local;
    });
    if (p >= .999) sig.img.removeAttribute('mask'); else sig.img.setAttribute('mask', 'url(#sigMask2)');
  }

  /* ---------- 3. scroll → targets; rAF lerp → paint (smooth, pausable, reversible) ---------- */
  let raf = 0;
  function measure() {
    if (home && home.hidden) return;
    const vh = innerHeight;
    items.forEach(it => {
      const r = it.el.getBoundingClientRect();
      // starts when the line enters the lower part of the screen; complete when its end passes ~58% height
      it.target = clamp((vh * .9 - r.top) / (vh * .32 + r.height));
    });
    if (sig) { const r = sig.el.getBoundingClientRect(); sig.target = clamp((vh * .92 - r.top) / (vh * .42)); }
    const ir = intro.getBoundingClientRect();
    const fadeIn = clamp((vh - ir.top) / (vh * .7)), fadeOut = clamp((ir.bottom - vh * .35) / (vh * .8));
    intro.style.setProperty('--bgo', (fadeIn * fadeOut).toFixed(3));
    intro.style.setProperty('--ipar', clamp(-ir.top / Math.max(1, ir.height - vh)).toFixed(4));
    if (hero) hero.style.setProperty('--hp', clamp(1 - ir.top / vh).toFixed(3));
  }
  function frame() {
    raf = 0; let moving = false;
    const k = reduce ? 1 : .14;
    items.forEach(it => {
      const d = it.target - it.cur;
      if (Math.abs(d) > .0008) { it.cur += d * k; moving = true; } else it.cur = it.target;
      paintUnits(it);
    });
    if (sig) {
      const d = sig.target - sig.cur;
      if (Math.abs(d) > .0008) { sig.cur += d * k; moving = true; } else sig.cur = sig.target;
      paintSig();
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', kick, {passive: true});
  addEventListener('resize', kick);
  addEventListener('hashchange', () => setTimeout(kick, 30));
  // hero stays pinned while the paper slides over it (offset if the hero is taller than the screen)
  const pin = () => { if (hero) hero.style.top = Math.min(0, innerHeight - hero.offsetHeight) + 'px'; };
  if (hero) { hero.style.position = 'sticky'; hero.style.zIndex = 0; pin(); addEventListener('resize', pin); }
  kick();

  /* ---------- 4. multilingual quote with ink-spill morph ---------- */
  const Q = [
    {t: '描き続ける。', lang: 'ja', name: 'Japanese', tr: 'Keep drawing.'},
    {t: 'Sigue creando.', lang: 'es', name: 'Spanish', tr: 'Keep creating.'},
    {t: 'Tout commence par un trait.', lang: 'fr', name: 'French', tr: 'Everything begins with a line.'},
    {t: 'L’arte non finisce mai.', lang: 'it', name: 'Italian', tr: 'Art never ends.'},
  ];
  const stage = document.getElementById('qStage'), qText = document.getElementById('qText'), qMeasure = document.getElementById('qMeasure');
  const qInk = document.getElementById('qInk'), qBlobs = document.getElementById('qBlobs');
  const qMeta = document.getElementById('qMeta'), qLang = document.getElementById('qLang'), qTr = document.getElementById('qTr');
  const turb = document.getElementById('inkTurb'), disp = document.getElementById('inkDisp'), blur = document.getElementById('inkBlur');
  const dmap = document.getElementById('dissolveMap');
  let qi = 0, visible = false, wake = null;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && wake) { wake(); wake = null; } }, {threshold: .35}).observe(stage);
  const whenVisible = () => visible ? Promise.resolve() : new Promise(r => wake = r);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const tween = (ms, fn) => new Promise(res => {
    const t0 = performance.now();
    const step = now => { const t = clamp((now - t0) / ms); fn(t, now); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });

  function setQuote(q) {
    qText.textContent = q.t; qText.lang = q.lang;
    qLang.textContent = q.name; qTr.textContent = q.tr;
  }
  // centre points of every visible character of a phrase, as laid out in the stage
  function charPoints(q) {
    qMeasure.textContent = q.t; qMeasure.lang = q.lang;
    const node = qMeasure.firstChild, s = stage.getBoundingClientRect(), pts = [], range = document.createRange();
    for (let i = 0; i < q.t.length; i++) {
      if (/\s/.test(q.t[i])) continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width) pts.push({x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * .55, h: r.height});
    }
    return pts;
  }
  let blobs = [];
  function buildBlobs(from, to) {
    const s = stage.getBoundingClientRect();
    qInk.setAttribute('width', s.width); qInk.setAttribute('height', s.height);
    qInk.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
    qBlobs.textContent = '';
    blobs = [];
    const lite = small.matches, rnd = (a, b) => a + Math.random() * (b - a);
    const add = (x, y, R, d) => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', 0);
      qBlobs.appendChild(c); blobs.push({c, R, d});
    };
    const seed = from.length ? from[Math.floor(Math.random() * from.length)] : to[Math.floor(to.length / 2)];
    const far = Math.max(1, ...[...from, ...to].map(p => Math.hypot(p.x - seed.x, p.y - seed.y)));
    // ink blooms from the current letters first, then runs on to where the next phrase will sit
    from.forEach(p => {
      add(p.x + rnd(-6, 6), p.y + rnd(-.16, .12) * p.h, p.h * rnd(.4, .72), Math.hypot(p.x - seed.x, p.y - seed.y) / far * .38);
      if (!lite && Math.random() < .55) add(p.x + rnd(-.35, .35) * p.h, p.y + rnd(-.5, .42) * p.h, p.h * rnd(.16, .38), rnd(.1, .5));
    });
    to.forEach(p => add(p.x + rnd(-4, 4), p.y + rnd(-6, 6), p.h * rnd(.5, .66), (from.length ? .3 : 0) + Math.hypot(p.x - seed.x, p.y - seed.y) / far * .42));
    // a few flung droplets
    const all = [...from, ...to], drops = lite ? 4 : 14;
    for (let i = 0; i < drops; i++) {
      const p = all[Math.floor(Math.random() * all.length)], a = Math.random() * Math.PI * 2, dist = p.h * rnd(.62, 1.15);
      add(p.x + Math.cos(a) * dist * 1.5, p.y + Math.sin(a) * dist * .7, p.h * rnd(.04, .12), rnd(.45, .75));
    }
  }
  // k: 0 → paper, 1 → fully flooded. Each blob blooms in its own window, so the ink travels.
  function setInk(k, now) {
    for (const b of blobs) b.c.setAttribute('r', (b.R * easeOut(clamp((k * 1.45 - b.d) / .7))).toFixed(1));
    if (!small.matches) {
      turb.setAttribute('baseFrequency', (0.028 + 0.006 * Math.sin(now / 260)).toFixed(4));
      disp.setAttribute('scale', (40 + 16 * Math.sin(now / 340 + 1)).toFixed(1));
    }
  }
  const dissolve = v => { dmap.setAttribute('scale', (v * 70).toFixed(1)); qText.style.filter = v > .002 ? 'url(#dissolve)' : ''; };

  async function enter() {                       // first phrase: an ink drop that resolves into words
    const q = Q[qi]; setQuote(q);
    buildBlobs([], charPoints(q));
    await tween(520, (t, now) => setInk(ease(t) * 1.05, now));
    qText.classList.add('shown'); dissolve(1);
    qMeta.classList.add('shown');
    await tween(900, (t, now) => { setInk(1.05 * (1 - ease(t)), now); dissolve(1 - easeOut(t)); });
    dissolve(0); setInk(0, 0);
  }
  async function morph() {
    const next = (qi + 1) % Q.length, from = charPoints(Q[qi]), to = charPoints(Q[next]);
    buildBlobs(from, to);
    qMeta.classList.remove('shown');
    await tween(1200, (t, now) => { const k = ease(t); setInk(k * 1.12, now); dissolve(Math.min(1, k * 1.4)); });
    qi = next; setQuote(Q[qi]);                 // swapped while fully under the ink
    await sleep(120);
    qMeta.classList.add('shown');
    await tween(950, (t, now) => { const k = 1 - ease(t); setInk(k * 1.12, now); dissolve(Math.max(0, k * 1.25 - .15)); });
    dissolve(0); setInk(0, 0);
  }
  async function loop() {
    await (document.fonts ? document.fonts.ready : Promise.resolve());
    if (reduce) {                                // no ink: phrases simply change in place
      setQuote(Q[0]); qText.classList.add('shown'); qMeta.classList.add('shown');
      setInterval(() => { if (visible) { qi = (qi + 1) % Q.length; setQuote(Q[qi]); } }, 6000);
      return;
    }
    await whenVisible();
    await enter();
    for (;;) {
      await sleep(3000);
      await whenVisible();
      await morph();
    }
  }
  loop();
})();
