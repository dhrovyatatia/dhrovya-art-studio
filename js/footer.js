/* Footer module: entrance, gentle parallax, a flock of ink birds. */
(() => {
  const foot = document.getElementById('siteFooter'); if (!foot) return;
  // Add real profile URLs here to show the "Elsewhere" column, e.g. {name:'Instagram', url:'https://instagram.com/...'}
  const SOCIAL = [];
  if (SOCIAL.length) {
    const col = document.getElementById('sfSocial'); col.hidden = false;
    col.querySelector('ul').innerHTML = SOCIAL.map(s => `<li><a href="${s.url}" rel="noopener">${s.name}</a></li>`).join('');
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:760px)');
  const svg = document.getElementById('sfBirds'), NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
  let visible = false, flying = false, raf = 0;

  // parallax
  const par = () => {
    const r = foot.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) foot.style.setProperty('--fpar', (clamp((innerHeight - r.top) / (innerHeight + r.height)) - .5).toFixed(3));
  };
  if (!reduce) addEventListener('scroll', par, {passive: true});

  new IntersectionObserver(([e]) => document.body.classList.toggle('foot-brand', e.isIntersecting), {rootMargin: '0px 0px -10% 0px'})
    .observe(foot.querySelector('.sf-brand'));

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { foot.classList.add('in'); par(); if (!reduce && !flying) setTimeout(launch, 1400); }
  }, {threshold: .25}).observe(foot);

  // one bird: two wings whose tips rise and fall; drawn around (0,0), ~22px wingspan
  function wingPath(f) {
    const tip = -1 - 7 * f, mid = -2.2 - 1.6 * f;
    return `M0 0 C-3 ${mid} -6.5 ${tip * .7} -11 ${tip} C-7 ${tip * .35 + 1.4} -3.4 1.4 0 1.7 Z ` +
           `M0 0 C3 ${mid} 6.5 ${tip * .7} 11 ${tip} C7 ${tip * .35 + 1.4} 3.4 1.4 0 1.7 Z ` +
           `M-1.3 .4 a1.5 1 0 1 0 2.9 0 a1.5 1 0 1 0 -2.9 0 Z`;
  }
  const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3; };

  let birds = [];
  function launch() {
    if (!visible || flying || reduce) return;
    flying = true;
    const W = foot.clientWidth, H = foot.clientHeight;
    const brand = foot.querySelector('.sf-brand').getBoundingClientRect(), fr = foot.getBoundingClientRect();
    const lite = small.matches, n = lite ? 6 : 13;
    // a shared flight line for the flock: rises from the text area, arcs over the scene, leaves top-right
    const sx = rnd(.05, .2) * W, sy = brand.bottom - fr.top + rnd(10, 70);
    const ex = W * rnd(.86, 1.06), ey = -40;
    const c1 = [sx + (ex - sx) * rnd(.25, .4), sy + rnd(-10, 50)];
    const c2 = [sx + (ex - sx) * rnd(.6, .75), Math.max(30, sy * rnd(.15, .45))];
    svg.textContent = ''; birds = [];
    for (let i = 0; i < n; i++) {
      const p = document.createElementNS(NS, 'path'); svg.appendChild(p);
      const a = rnd(0, Math.PI * 2), rad = Math.sqrt(Math.random()) * (lite ? 50 : 90);
      birds.push({p, ox: Math.cos(a) * rad * 1.4, oy: Math.sin(a) * rad * .7,
        delay: i === 0 ? 0 : rnd(0, lite ? 1.2 : 2.2), dur: rnd(6.2, 7.8), s: rnd(.8, 1.35),
        hz: rnd(3.2, 4.4), ph: rnd(0, 6.28), wob: rnd(.8, 1.6), wph: rnd(0, 6.28), gl: rnd(0, 6.28)});
    }
    const path = {sx, sy, ex, ey, c1, c2};
    const t0 = performance.now();
    const step = now => {
      const T = (now - t0) / 1000; let alive = false;
      for (const b of birds) {
        const t = clamp((T - b.delay) / b.dur);
        if (t <= 0 || t >= 1) { b.p.setAttribute('d', ''); if (t <= 0) alive = true; continue; }
        alive = true;
        const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;            // gentle take-off and drift
        const spread = 1 + t * .6;
        const x = bez(path.sx, path.c1[0], path.c2[0], path.ex, e) + b.ox * spread + Math.sin(T * b.wob + b.wph) * 6;
        const y = bez(path.sy, path.c1[1], path.c2[1], path.ey, e) + b.oy * spread + Math.cos(T * b.wob * .8 + b.wph) * 5;
        const e2 = Math.min(1, e + .01);
        const dx = bez(path.sx, path.c1[0], path.c2[0], path.ex, e2) - bez(path.sx, path.c1[0], path.c2[0], path.ex, e);
        const dy = bez(path.sy, path.c1[1], path.c2[1], path.ey, e2) - bez(path.sy, path.c1[1], path.c2[1], path.ey, e);
        const glide = .35 + .65 * clamp(.5 + Math.sin(T * .9 + b.gl) * .9);          // flap, then glide a little
        const f = Math.sin(T * b.hz * 6.283 + b.ph) * glide;
        const sc = b.s * (1 - .38 * t);                                                // shrinking into the distance
        const rot = Math.atan2(dy, dx) * 180 / Math.PI * .28 + Math.sin(T * 2 + b.ph) * 3;
        const op = Math.min(clamp(t / .06), clamp((1 - t) / .18));
        b.p.setAttribute('d', wingPath(f));
        b.p.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})`);
        b.p.setAttribute('opacity', op.toFixed(2));
      }
      if (alive) raf = requestAnimationFrame(step);
      else { flying = false; svg.textContent = ''; setTimeout(launch, rnd(3000, 5000)); }
    };
    raf = requestAnimationFrame(step);
  }
})();
