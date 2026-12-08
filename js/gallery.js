/* ======================================================================
   ARTWORK DATA — edit here.
   wall: 'left' | 'front' | 'right'   (order within a wall = near → far, or left → right on the front wall)
   size: 'L' | 'M' | 'S'               (frame size on the wall)
   title / description / materials / year / category: fill in when ready — empty values show as placeholders.
   year is only pre-filled where it is written on the drawing itself.
   ====================================================================== */
const GALLERY_ARTWORKS = [
  {id:'dh-13', image:'gallery/thumbs/13.jpg', thumb:'gallery/thumbs/13.jpg', full:'gallery/full/13.jpg', w:604, h:716, wall:'left',  size:'L', title:"Original Artwork – Creator's Own Design", description:"An original character illustration showcasing the creator's imagination and individual artistic style. The intricate details and expressive linework give the artwork a distinctive identity.", materials:"Graphite pencil"},
  {id:'dh-10', image:'gallery/thumbs/10.jpg', thumb:'gallery/thumbs/10.jpg', full:'gallery/full/10.jpg', w:648, h:420, wall:'left',  size:'M', title:"Miyamoto Musashi – Vagabond", description:"An expressive illustration of Miyamoto Musashi reflecting his journey of self-discovery and inner strength. His thoughtful pose captures the philosophical and spiritual themes of Vagabond.", materials:"Black ink pen"},
  {id:'dh-12', image:'gallery/thumbs/12.jpg', thumb:'gallery/thumbs/12.jpg', full:'gallery/full/12.jpg', w:487, h:442, wall:'left',  size:'S', title:"Friend – 20th Century Boys", description:"A mysterious character portrait featuring an unusual masked face and a formal outfit. The detailed eye design and cross-hatching create a dark, intriguing appearance.", materials:"Black fineliner"},
  {id:'dh-02', image:'gallery/thumbs/02.jpg', thumb:'gallery/thumbs/02.jpg', full:'gallery/full/02.jpg', w:586, h:598, wall:'left',  size:'S', title:"Arthur Morgan – Red Dead Redemption 2", description:"A detailed portrait of Arthur Morgan, capturing his rugged appearance and contemplative personality. The expressive pencil shading and fine strokes highlight the character's western outlaw aesthetic.", materials:"Graphite pencils, charcoal pencil, blending stump"},
  {id:'dh-09', image:'gallery/thumbs/09.jpg', thumb:'gallery/thumbs/09.jpg', full:'gallery/full/09.jpg', w:540, h:770, wall:'left',  size:'M', title:"Toji Fushiguro – Jujutsu Kaisen", description:"A muscular character study of Toji Fushiguro highlighting his exceptional physical strength and impressive anatomy. The detailed cross-hatching adds depth and realism to the illustration.", materials:"Graphite pencils, black fineliner, charcoal"},
  {id:'dh-07', image:'gallery/thumbs/07.jpg', thumb:'gallery/thumbs/07.jpg', full:'gallery/full/07.jpg', w:708, h:718, wall:'front', size:'L', title:"Guts – Berserk", description:"A powerful portrait of Guts highlighting his fierce expression and unwavering determination. The heavy black shading and intricate linework create a bold manga-inspired appearance.", materials:"Black brush pen, fineliners, graphite pencils"},
  {id:'dh-01', image:'gallery/thumbs/01.jpg', thumb:'gallery/thumbs/01.jpg', full:'gallery/full/01.jpg', w:772, h:814, wall:'front', size:'L', title:"Hijikata Toshiro – Gintama", description:"A striking portrait of Hijikata Toshiro, known for his disciplined nature and strong warrior spirit. The detailed hair, expressive features and dramatic shading bring the character to life.", materials:"Charcoal pencil"},
  {id:'dh-03', image:'gallery/thumbs/03.jpg', thumb:'gallery/thumbs/03.jpg', full:'gallery/full/03.jpg', w:598, h:827, wall:'front', size:'L', title:"Dante – Devil May Cry", description:"A menacing illustration of Dante in his demonic form, armed with his pistols and towering sword. The rough charcoal strokes and deep shading give the figure a dark, imposing presence.", materials:"Charcoal pencil"},
  {id:'dh-08', image:'gallery/thumbs/08.jpg', thumb:'gallery/thumbs/08.jpg', full:'gallery/full/08.jpg', w:686, h:648, wall:'right', size:'L', title:"Guts – Berserk", description:"A detailed portrait of Guts showcasing his intense expression and warrior-like appearance. The bold ink strokes and contrasting shadows highlight his strength and determination.", materials:"Black fineliner, graphite pencils"},
  {id:'dh-05', image:'gallery/thumbs/05.jpg', thumb:'gallery/thumbs/05.jpg', full:'gallery/full/05.jpg', w:451, h:730, wall:'right', size:'M', title:"Original Artwork – Creator's Own Design", description:"A vivid original character sketch, drawn mid-smoke with a relaxed, faraway gaze. Loose black brush lines and bold strokes of neon yellow, orange and pink give the piece a raw, electric energy.", materials:"Highlighters, black brush pen"},
  {id:'dh-04', image:'gallery/thumbs/04.jpg', thumb:'gallery/thumbs/04.jpg', full:'gallery/full/04.jpg', w:676, h:527, wall:'right', size:'S', title:"Dante – Devil May Cry", description:"A collection of character illustrations inspired by the dark fantasy world of Dante's Inferno. The expressive sketches and selective use of colour create a dramatic visual composition.", materials:"Graphite pencils, black fineliners, colour markers"},
  {id:'dh-06', image:'gallery/thumbs/06.jpg', thumb:'gallery/thumbs/06.jpg', full:'gallery/full/06.jpg', w:748, h:524, wall:'right', size:'S', title:"Yuuichi Katagiri – Tomodachi Game", description:"A dramatic manga illustration of Yuuichi Katagiri, known for his cunning intelligence and unpredictable personality. The contrasting panels capture his unsettling smile and intense expressions.", materials:"Charcoal pencils"},
  {id:'dh-11', image:'gallery/thumbs/11.jpg', thumb:'gallery/thumbs/11.jpg', full:'gallery/full/11.jpg', w:612, h:716, wall:'right', size:'M', title:"Gintoki Sakata – Gintama", description:"A dynamic illustration of Gintoki holding his wooden sword in a powerful action pose. The rough strokes and dramatic shading capture his fearless yet carefree personality.", materials:"Graphite pencils"},
];

(() => {
  const root = document.getElementById('v-gallery'); if (!root) return;
  const stage = document.getElementById('gxStage'), box = document.getElementById('gxBox');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flatMQ = matchMedia('(max-width:760px)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const WALLS = ['left', 'front', 'right'];
  const walls = Object.fromEntries(WALLS.map(w => [w, root.querySelector(`.gx-wall[data-wall="${w}"]`)]));
  const ORDER = WALLS.flatMap(w => GALLERY_ARTWORKS.filter(a => a.wall === w));     // reading order: left → front → right
  const SIZE_H = {L: .34, M: .26, S: .19}, FRONT_SCALE = 1.25;                                            // frame height as a share of wall height
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const label = a => a.title || `Artwork ${ORDER.indexOf(a) + 1}`;

  /* ---------- build frames from data ---------- */
  const frames = new Map();
  ORDER.forEach((a, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gx-frame'; b.dataset.size = a.size; b.dataset.id = a.id;
    b.style.setProperty('--ar', (a.w / a.h).toFixed(4));
    b.setAttribute('aria-label', `View artwork: ${label(a)}`);
    b.innerHTML = `<span class="gx-mat"><img src="${a.thumb}" width="${a.w}" height="${a.h}" alt="" loading="lazy" decoding="async"></span><span class="gx-label">View artwork</span>`;
    b.addEventListener('click', e => { if (dragMoved) { e.preventDefault(); return; } openArt(ORDER.indexOf(a), b); });
    walls[a.wall].appendChild(b);
    frames.set(a.id, b);
  });

  /* ---------- room geometry + curated hanging ---------- */
  let G = {};
  function layout() {
    if (root.hidden) return;
    const flat = flatMQ.matches;
    frames.forEach(f => { if (flat) { f.style.cssText = `--ar:${f.style.getPropertyValue('--ar')}`; } });
    if (flat) return;
    const W = stage.clientWidth, H = stage.clientHeight;
    const P = Math.round(Math.max(W * .6, H * .78)), D = Math.round(P * 1.62), E = Math.round(P * .5);
    G = {W, H, P, D, E};
    stage.style.setProperty('--W', W + 'px'); stage.style.setProperty('--H', H + 'px');
    stage.style.setProperty('--P', P + 'px'); stage.style.setProperty('--s', (P / (P + D)).toFixed(5)); stage.style.setProperty('--D', D + 'px'); stage.style.setProperty('--E', E + 'px');
    WALLS.forEach(w => hang(w));
  }
  // Group small pieces into stacked pairs, then spread the columns evenly along the wall at eye level.
  function hang(wall) {
    const {W, H, D, E} = G;
    const items = GALLERY_ARTWORKS.filter(a => a.wall === wall);
    const dims = a => {
      const fh = H * SIZE_H[a.size] * (wall === 'front' ? FRONT_SCALE : 1), t = fh * .045, p = fh * .12, ih = fh - 2 * (t + p), iw = ih * a.w / a.h;
      return {a, fh, fw: iw + 2 * (t + p), t, p};
    };
    const cols = [];
    for (let i = 0; i < items.length; i++) {
      const d = dims(items[i]);
      if (items[i].size === 'S' && items[i + 1] && items[i + 1].size === 'S') {
        const d2 = dims(items[++i]);
        cols.push({w: Math.max(d.fw, d2.fw), list: [d, d2]});
      } else cols.push({w: d.fw, list: [d]});
    }
    const front = wall === 'front';
    const span = front ? [W * .1, W * .9] : [D * .1, D * .9];          // along the wall
    const avail = span[1] - span[0], gapMin = H * .07;
    let total = cols.reduce((s, c) => s + c.w, 0) + gapMin * (cols.length - 1);
    const k = Math.min(1, avail / total);
    const gap = Math.min(H * .22, (avail - total * k) / Math.max(1, cols.length - 1) + gapMin * k);
    total = cols.reduce((s, c) => s + c.w * k, 0) + gap * (cols.length - 1);
    let x = span[0] + (avail - total) / 2;
    const eye = H * (front ? .56 : .5);
    cols.forEach(c => {
      const stackH = c.list.reduce((s, d) => s + d.fh * k, 0) + (c.list.length - 1) * gapMin * .6 * k;
      let y = eye - stackH / 2;
      c.list.forEach(d => {
        const fw = d.fw * k, fh = d.fh * k, cx = x + (c.w * k - fw) / 2;
        // side walls run from the viewer outward: left wall x grows with depth, right wall x shrinks
        const left = front ? cx : wall === 'left' ? E + cx : D - cx - fw;
        Object.assign(frames.get(d.a.id).style, {left: left + 'px', top: y + 'px', width: fw + 'px', height: fh + 'px'});
        const f = frames.get(d.a.id).style;
        f.setProperty('--t', d.t * k + 'px'); f.setProperty('--p', d.p * k + 'px'); f.setProperty('--fh', fh + 'px');
        y += fh + gapMin * .6 * k;
      });
      x += c.w * k + gap;
    });
  }

  /* ---------- a steady point of view; on phones the buttons/swipe pick which wall is shown ---------- */
  let view = 'front';
  const buttons = [...root.querySelectorAll('.gx-views button')];
  function setView(v) {
    view = v;
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
    WALLS.forEach(w => walls[w].classList.toggle('active', w === v));
  }
  buttons.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  const apply = () => {};
  const dragMoved = false;
  let sx = null;
  stage.addEventListener('touchstart', e => { if (flatMQ.matches) sx = e.touches[0].clientX; }, {passive: true});
  stage.addEventListener('touchend', e => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 60) { const i = WALLS.indexOf(view) + (dx > 0 ? -1 : 1); if (WALLS[i]) setView(WALLS[i]); }
  }, {passive: true});

  /* ---------- entrance each time the page opens ---------- */
  function enter() {
    layout();
    if (reduce) { root.classList.remove('pre'); return; }
    root.classList.add('pre');
    void root.offsetWidth;
    requestAnimationFrame(() => {
      root.classList.remove('pre');
      ORDER.forEach((a, i) => { frames.get(a.id).style.transitionDelay = (150 + i * 45) + 'ms'; });
      setTimeout(() => frames.forEach(f => f.style.transitionDelay = ''), 1600);
    });
  }
  const onRoute = () => { if (location.hash === '#gallery') requestAnimationFrame(enter); else if (ov.classList.contains('open')) closeArt(true); };
  addEventListener('hashchange', onRoute);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); apply(); }, 120); });
  flatMQ.addEventListener('change', () => { layout(); apply(); });
  /* lay the room out whenever the stage gets (or changes) its size, e.g. when the page is first un-hidden */
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (!root.hidden && stage.clientWidth) layout(); }).observe(stage);

  /* ---------- detail overlay with a shared-element expand ---------- */
  const ov = document.getElementById('gxOv'), ovImg = document.getElementById('gxOvImg');
  const $id = id => document.getElementById(id);
  let idx = -1, opener = null, busy = false;
  const ph = (v, txt) => v ? v : `<span class="ph">${txt}</span>`;
  function fill(i) {
    const a = ORDER[i];
    ovImg.src = a.full; ovImg.width = a.w; ovImg.height = a.h; ovImg.alt = label(a);
    $id('gxOvWall').textContent = `${a.wall === 'front' ? 'Front' : a.wall === 'left' ? 'Left' : 'Right'} wall`;
    $id('gxOvTitle').innerHTML = ph(a.title, 'Title to be added');
    $id('gxOvDesc').innerHTML = ph(a.description, 'Description to be added.');
    $id('gxOvMat').innerHTML = ph(a.materials, 'To be added');
    $id('gxCount').textContent = `${String(i + 1).padStart(2, '0')} / ${String(ORDER.length).padStart(2, '0')}`;
  }
  const card = $id('gxCard'), mt = card.querySelector('.mt');
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)', EASE_IN = 'cubic-bezier(.5,0,.75,.2)', CAMERA = 'cubic-bezier(.55,.05,.35,1)';
  const ready = img => img.complete && img.naturalWidth ? Promise.resolve() : (img.decode ? img.decode().catch(() => {}) : new Promise(r => { img.onload = img.onerror = r; }));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* Start instantly with the already-loaded wall image, then swap in the full-size drawing once it has decoded. */
  const fulls = new Map();
  const preload = i => { const a = ORDER[i]; if (!fulls.has(a.full)) { const im = new Image(); im.src = a.full; fulls.set(a.full, (im.decode ? im.decode() : Promise.resolve()).then(() => true, () => false)); } return fulls.get(a.full); };
  function showSharp(i, from) {
    const full = ORDER[i].full, thumb = from && from.querySelector('img');
    const p = preload(i);
    if (thumb && thumb.complete && thumb.naturalWidth) ovImg.src = thumb.currentSrc || thumb.src;
    p.then(ok => { if (ok && idx === i) ovImg.src = full; });
  }
  frames.forEach(f => ['pointerenter', 'focus'].forEach(t => f.addEventListener(t, () => { const i = ORDER.findIndex(a => frames.get(a.id) === f); if (i >= 0) preload(i); })));

  /* ---------- 1. the camera walks up to the frame ---------- */
  let camAnim = null;
  function cameraTo(frame) {
    const img = frame.querySelector('img') || frame, f = img.getBoundingClientRect(), st = stage.getBoundingClientRect();
    const fx = f.left + f.width / 2, fy = f.top + f.height / 2;
    const S = Math.min(7, Math.max(1.6, Math.min(innerWidth * .9 / f.width, innerHeight * .9 / f.height)));
    const tx = innerWidth / 2 - fx, ty = innerHeight / 2 - fy;
    const tilt = fx < innerWidth * .4 ? 1.2 : fx > innerWidth * .6 ? -1.2 : 0;     // a slight turn of the head toward side walls
    stage.style.transformOrigin = `${fx - st.left}px ${fy - st.top}px`;
    camAnim = stage.animate([
      {transform: 'none', filter: 'blur(0px)'},
      {transform: `translate(${tx * -.02}px,${ty * -.02}px) scale(.985) rotate(${-tilt * .3}deg)`, offset: .14},   // a breath back before stepping in
      {transform: `translate(${tx * .55}px,${ty * .55}px) scale(${1 + (S - 1) * .35}) rotate(${tilt * .6}deg)`, offset: .6},
      {transform: `translate(${tx}px,${ty}px) scale(${S}) rotate(${tilt}deg)`, filter: 'blur(1.5px)'}
    ], {duration: 1150, easing: CAMERA, fill: 'forwards'});
    return camAnim.finished;
  }
  function cameraBack() {
    if (!camAnim) return Promise.resolve();
    const a = camAnim; camAnim = null;
    a.updatePlaybackRate(1.25); a.reverse();
    return a.finished.then(() => { a.cancel(); stage.style.transformOrigin = ''; });
  }

  /* ---------- 2. through the glass ---------- */
  const glass = document.createElement('div'); glass.className = 'gx-glass'; glass.setAttribute('aria-hidden', 'true'); ov.prepend(glass);
  const throughGlass = () => glass.animate([
    {opacity: 0, backgroundPosition: '-120% 0'},
    {opacity: 1, offset: .35},
    {opacity: 0, backgroundPosition: '220% 0'}
  ], {duration: 700, easing: 'cubic-bezier(.3,0,.2,1)'});

  /* ---------- 3. the drawing arrives as ink running down the paper ---------- */
  let inkRun = 0;
  function inkReveal() {
    const run = ++inkRun;
    mt.querySelectorAll('canvas.gx-inkc').forEach(c => c.remove());
    const r = ovImg.getBoundingClientRect(); if (!r.width) return Promise.resolve();
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    const cv = document.createElement('canvas'); cv.className = 'gx-inkc'; cv.width = W; cv.height = H;
    Object.assign(cv.style, {left: ovImg.offsetLeft + 'px', top: ovImg.offsetTop + 'px', width: r.width + 'px', height: r.height + 'px'});
    mt.appendChild(cv); ovImg.style.visibility = 'hidden';
    const ctx = cv.getContext('2d'), mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const m = mask.getContext('2d');
    // the front: a soft, wandering edge; some stretches are "wetter" and run faster
    const N = Math.ceil(W / (4 * dpr)) + 1, dx = W / (N - 1), rnd = () => Math.random();
    const wet = new Float32Array(N); let w = rnd();
    for (let i = 0; i < N; i++) { w += (rnd() - .5) * .35; w = Math.min(1.25, Math.max(.75, w)); wet[i] = w; }
    for (let k = 0; k < 3; k++) for (let i = 1; i < N - 1; i++) wet[i] = (wet[i - 1] + wet[i] + wet[i + 1]) / 3;
    const drips = Array.from({length: 6 + Math.round(W / (90 * dpr))}, () => ({
      x: rnd() * W, w: (2.5 + rnd() * 4.5) * dpr, lead: 0, v: 0, g: (.5 + rnd()) * H * .9, stop: H * (.06 + rnd() * .16), born: .05 + rnd() * .45}));
    const T = 2300, t0 = performance.now();
    const ph = rnd() * 10;
    const edge = (i, front, t) => front * wet[i] + Math.sin(i * .21 + ph + t * 1.3) * 6 * dpr + Math.sin(i * .057 + ph * 2) * 14 * dpr;
    return new Promise(done => {
      let last = t0;
      const frame = now => {
        if (run !== inkRun) return done();
        const t = Math.min(1, (now - t0) / T), dt = Math.min(.05, (now - last) / 1000); last = now;
        const front = (H * 1.25) * Math.pow(t, 1.55) - 20 * dpr;        // accelerates as gravity takes the ink
        m.clearRect(0, 0, W, H); m.fillStyle = '#000'; m.shadowColor = '#000'; m.shadowBlur = 7 * dpr;
        m.beginPath(); m.moveTo(0, -10);
        const ys = new Float32Array(N);
        for (let i = 0; i < N; i++) { ys[i] = edge(i, front, t); m.lineTo(i * dx, ys[i]); }
        m.lineTo(W, -10); m.closePath(); m.fill();
        // drips run ahead of the front, slow, swell at the tip and are swallowed as the ink catches up
        drips.forEach(d => {
          if (t < d.born) return;
          d.v += d.g * dt; d.v *= .965; d.lead = Math.min(d.stop, d.lead + d.v * dt);
          const i = Math.min(N - 1, Math.round(d.x / dx)), y0 = ys[i] - 2 * dpr, y1 = y0 + d.lead;
          m.beginPath(); m.moveTo(d.x - d.w / 2, y0); m.quadraticCurveTo(d.x - d.w * .35, (y0 + y1) / 2, d.x - d.w * .3, y1);
          m.arc(d.x, y1, d.w * .62, Math.PI, 0, true); m.quadraticCurveTo(d.x + d.w * .35, (y0 + y1) / 2, d.x + d.w / 2, y0); m.closePath(); m.fill();
        });
        // composite: the drawing only where ink has reached, with a darker wet edge
        ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
        ctx.drawImage(ovImg, 0, 0, W, H);
        ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0);
        ctx.globalCompositeOperation = 'source-atop';
        const wetA = .55 * (1 - Math.max(0, t - .75) / .25);
        ctx.strokeStyle = `rgba(22,20,18,${wetA})`; ctx.lineWidth = 10 * dpr; ctx.shadowColor = 'rgba(22,20,18,.6)'; ctx.shadowBlur = 14 * dpr;
        ctx.beginPath(); for (let i = 0; i < N; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, i * dx, ys[i] - 3 * dpr); ctx.stroke();
        ctx.shadowBlur = 0;
        if (t < 1) requestAnimationFrame(frame);
        else { ovImg.style.visibility = ''; cv.animate([{opacity: 1}, {opacity: 0}], {duration: 300}).finished.then(() => cv.remove()); done(); }
      };
      requestAnimationFrame(frame);
    });
  }

  async function openArt(i, from) {
    if (busy) return; busy = true; idx = i; opener = from; fill(i);
    ov.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    showSharp(i, from); preload(i);
    if (reduce || !from) {
      ov.classList.add('open'); card.animate([{opacity: 0}, {opacity: 1}], {duration: 250, fill: 'forwards'});
      ov.classList.add('shown'); busy = false; $id('gxClose').focus({preventScroll: true}); return;
    }
    await cameraTo(from);                                   // walk up to the frame
    await Promise.race([preload(i), wait(250)]);
    ov.classList.add('open'); throughGlass();               // pass through the glass
    card.animate([{opacity: 0, transform: 'scale(1.06)', filter: 'blur(6px)'}, {opacity: 1, transform: 'none', filter: 'blur(0px)'}],
      {duration: 650, easing: EASE_OUT, fill: 'forwards'});
    await wait(120);
    const ink = inkReveal();                                // and the ink runs down
    setTimeout(() => ov.classList.add('shown'), 700);
    busy = false; $id('gxClose').focus({preventScroll: true});
    await ink;
  }
  async function closeArt(instant) {
    if (busy && !instant) return; busy = true; inkRun++;
    ov.classList.remove('shown');
    if (instant) { card.getAnimations().forEach(a => a.cancel()); if (camAnim) { camAnim.cancel(); camAnim = null; } }
    else {
      ov.classList.remove('open');
      const out = card.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(1.04)', filter: 'blur(4px)'}], {duration: reduce ? 160 : 380, easing: EASE_IN, fill: 'forwards'});
      await out.finished;
      await cameraBack();                                   // step back into the room
    }
    card.getAnimations().forEach(a => a.cancel());
    mt.querySelectorAll('canvas.gx-inkc').forEach(c => c.remove()); ovImg.style.visibility = '';
    ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    const back = frames.get(ORDER[idx].id), f = back || opener; f && f.focus({preventScroll: true});
    busy = false;
  }
  async function step(d) {
    if (busy) return; busy = true;
    const dir = d > 0 ? 1 : -1;
    idx = (idx + d + ORDER.length) % ORDER.length; inkRun++;
    ov.classList.remove('shown');
    if (!reduce) await mt.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-24 * dir}px)`}], {duration: 260, easing: EASE_IN}).finished;
    mt.querySelectorAll('canvas.gx-inkc').forEach(c => c.remove());
    fill(idx); showSharp(idx, frames.get(ORDER[idx].id));
    await Promise.race([Promise.all([ready(ovImg), preload(idx)]), wait(500)]);
    if (!reduce) { ovImg.style.visibility = 'hidden'; mt.animate([{opacity: 0, transform: `translateX(${24 * dir}px)`}, {opacity: 1, transform: 'none'}], {duration: 420, easing: EASE_OUT}); }
    setTimeout(() => ov.classList.add('shown'), reduce ? 0 : 500);
    busy = false;
    if (!reduce) { await wait(60); await inkReveal(); }
  }
  $id('gxOvBg').addEventListener('click', () => closeArt());
  $id('gxClose').addEventListener('click', () => closeArt());
  $id('gxPrev').addEventListener('click', () => step(-1));
  $id('gxNext').addEventListener('click', () => step(1));
  addEventListener('keydown', e => {
    if (!ov.classList.contains('open')) return;
    if (e.key === 'Escape') closeArt();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {
      const f = [...ov.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  onRoute();
})();
