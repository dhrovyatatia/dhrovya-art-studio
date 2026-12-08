(() => {
  // Titles are working titles — rename freely.
  const WORKS = [
    {f:'01',w:772,h:814,t:'Petals & Smoke',m:'Charcoal, graphite & acrylic',d:'23 Oct 2023'},
    {f:'10',w:648,h:420,t:'Inside, I Am Infinite',m:'Ink on paper',d:'19 May 2023'},
    {f:'07',w:708,h:718,t:'Hold the Line',m:'Ink on paper',d:'23 Jun 2023'},
    {f:'03',w:598,h:827,t:'The Hollow Gunslinger',m:'Pen on paper',d:'24 Mar 2024'},
    {f:'02',w:586,h:598,t:'Last Light',m:'Graphite on paper',d:''},
    {f:'09',w:540,h:770,t:'Back Study',m:'Pen on paper',d:'15 Apr 2023'},
    {f:'12',w:487,h:442,t:'The Offer',m:'Ballpoint on paper',d:''},
    {f:'08',w:686,h:648,t:'Quiet Resolve',m:'Ink on paper',d:''},
    {f:'11',w:612,h:716,t:'Drawn Blade',m:'Graphite on paper',d:''},
    {f:'06',w:748,h:524,t:'Mission Complete',m:'Ink, two-page spread',d:'May 2023'},
    {f:'05',w:451,h:730,t:'Neon Study No. 49',m:'Highlighter & ink',d:'10 Nov 2023'},
    {f:'04',w:676,h:527,t:'Sketch Sheet',m:'Ink & marker',d:'Apr 2024'},
  ];
  // Hero hang: [work index, scale relative to wall height, parallax depth]
  const HANG = [ [0,1,1], [1,.66,.6], [2,.78,.8], [3,.92,.5], [4,.62,.9], [5,.8,.4], [7,.72,.7], [6,.58,.5], [8,.86,.8], [9,.62,.6], [11,.7,.5] ];

  const $ = s => document.querySelector(s);
  const hero = $('.hero'), wall = $('#wall');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const meta = w => [w.m, w.d].filter(Boolean).join(' · ');

  // ---------- Hero frames ----------
  const heroImgs = [];
  function addHang(idx, s, d, i) {
    const w = WORKS[idx];
    const hang = document.createElement('div');
    hang.className = 'hang'; hang.style.setProperty('--i', Math.min(i, 12));
    hang.innerHTML = `<div class="float" style="--d:${d}"><div class="f3" style="--s:${s};--ar:${(w.w/w.h).toFixed(4)}">
      <span class="cast"></span><span class="contact"></span>
      <button class="frame" aria-label="View ${w.t}">
        <span class="side l"></span><span class="side r"></span><span class="side t"></span><span class="side b"></span>
        <span class="face"><span class="mat"><img src="art/${w.f}.jpg" width="${w.w}" height="${w.h}" alt="${w.t}, ${w.m}" decoding="async" ${i<4?'fetchpriority="high"':''}></span><span class="glare"></span></span>
      </button></div></div>`;
    hang.querySelector('button').addEventListener('click', e => openLb(idx, e.currentTarget));
    wall.appendChild(hang);
    return hang;
  }
  HANG.forEach(([idx, s, d], i) => heroImgs.push(addHang(idx, s, d, i).querySelector('img')));
  // Keep hanging pieces (cycling through the collection) until the wall runs off the right edge
  function fillWall() {
    if (matchMedia('(max-width:760px)').matches) return;
    let n = wall.children.length;
    while (n < 40 && wall.lastElementChild.getBoundingClientRect().right < innerWidth + 60) {
      const [idx, s, d] = HANG[n % HANG.length];
      addHang(idx, s, d, n++);
    }
  }
  fillWall();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fillWall, 200); });


  // ---------- Entrance sequence ----------
  const sig = $('#sig'), sigImage = sig.querySelector('image');
  const paths = [...sig.querySelectorAll('mask path')];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const unmask = () => sigImage.removeAttribute('mask');   // final state = the untouched original signature

  async function drawSignature() {
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i], len = +p.dataset.len;
      p.style.visibility = 'visible';
      await p.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}],
        {duration: 170 + len * 0.62, easing: 'cubic-bezier(.5,.08,.3,1)', fill: 'forwards'}).finished;
      if (i < paths.length - 1) await sleep(i === 1 ? 170 : 110);   // pen lifts
    }
  }
  const finish = () => { hero.classList.add('signed'); document.body.classList.add('signed-all'); };

  async function run() {
    const ready = Promise.all(heroImgs.map(img => img.decode().catch(() => {})));
    await Promise.race([ready, sleep(2500)]);
    if (reduce) { unmask(); hero.classList.add('play', 'ready'); finish(); return; }
    requestAnimationFrame(() => hero.classList.add('play'));
    await sleep(150 + HANG.length * 130 + 650);
    await drawSignature();
    unmask(); finish();
    setTimeout(() => hero.classList.add('ready'), 1800);
  }
  run();

  // ---------- Cursor parallax on the wall ----------
  const fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)');
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(hero);
  function tick() {
    cx += (tx - cx) * 0.055; cy += (ty - cy) * 0.055;
    hero.style.setProperty('--mx', cx.toFixed(4)); hero.style.setProperty('--my', cy.toFixed(4));
    raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(tick) : 0;
  }
  addEventListener('pointermove', e => {
    if (reduce || !fine.matches || !inView) return;
    tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(tick);
  }, {passive: true});
  document.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });

  // ---------- Glass menu ----------
  const glass = $('#glass'), ind = $('#gInd'), links = [...glass.querySelectorAll('a')];
  const topbar = $('#topbar'), menuBtn = $('#menuBtn');
  let active = null;
  function moveInd(a) {
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
    ind.style.opacity = 1;
  }
  links.forEach(a => {
    a.addEventListener('pointerenter', () => moveInd(a));
    a.addEventListener('focus', () => moveInd(a));
    a.addEventListener('click', () => { topbar.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
  });
  glass.addEventListener('pointermove', e => {
    if (reduce || !fine.matches) return;
    const r = glass.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    glass.classList.add('tilt');
    glass.style.setProperty('--ry', ((px - .5) * 10).toFixed(2) + 'deg');
    glass.style.setProperty('--rx', ((.5 - py) * 14).toFixed(2) + 'deg');
    glass.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    glass.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    glass.style.setProperty('--gxn', (px * 100).toFixed(1) + '%');
  });
  glass.addEventListener('pointerleave', () => {
    glass.classList.remove('tilt');
    ['--rx', '--ry'].forEach(p => glass.style.setProperty(p, '0deg'));
    moveInd(active);
  });
  menuBtn.addEventListener('click', () => {
    const open = topbar.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  // ---------- Pages (hash routes) ----------
  const views = [...document.querySelectorAll('.view')];
  const ROUTES = ['gallery', 'atelier', 'artist', 'correspondence'];
  let first = true;
  function route() {
    const r = decodeURIComponent(location.hash.slice(1));
    const page = ROUTES.includes(r) ? r : null;
    views.forEach(v => {
      const show = page ? v.dataset.route === page : v.classList.contains('home');
      v.hidden = !show;
      v.classList.remove('enter');
      if (show && page && !first) { void v.offsetWidth; v.classList.add('enter'); }
    });
    document.body.classList.toggle('on-page', !!page);
    active = page ? links.find(a => a.dataset.sec === page) : null;
    links.forEach(a => { a.classList.toggle('on', a === active); a.toggleAttribute('aria-current', a === active); });
    if (!glass.matches(':hover')) moveInd(active);
    if (page) { scrollTo({top: 0, behavior: 'instant'}); document.title = active.textContent + ' — Dhrovya'; }
    else {
      document.title = 'Dhrovya — An Independent Art Studio';
      const target = r && r !== 'home' ? document.getElementById(r) : null;
      if (target) target.scrollIntoView({behavior: first ? 'instant' : 'smooth'});
      else if (!first) scrollTo({top: 0, behavior: 'instant'});
    }
    first = false;
  }
  addEventListener('hashchange', route);
  route();
})();
