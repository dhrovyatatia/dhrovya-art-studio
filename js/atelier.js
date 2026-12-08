/* Atelier module: reveals, light parallax, drawing board, enquiry context for Correspondence. */
(() => {
  const root = document.getElementById('v-atelier'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width:761px)');

  // reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  root.querySelectorAll('.rv,.rv-line,.draw').forEach(el => reduce ? el.classList.add('in') : io.observe(el));

  // gentle parallax on the faint background drawings (desktop only)
  const pars = [...root.querySelectorAll('[data-par]')];
  let raf = 0;
  const par = () => {
    raf = 0; if (root.hidden || reduce || !wide.matches) return;
    pars.forEach(el => { const r = el.parentElement.getBoundingClientRect(); el.style.setProperty('--par', (-(r.top + r.height / 2 - innerHeight / 2) * +el.dataset.par).toFixed(1)); });
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(par); }, {passive: true});

  // in-page scroll cue
  root.querySelectorAll('[data-scroll]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); document.querySelector(a.getAttribute('href')).scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
  }));

  // enquiry context → Correspondence (kept for this visit; the page reads it when it opens)
  root.querySelectorAll('[data-enquiry]').forEach(a => a.addEventListener('click', () => {
    window.DHROVYA_ENQUIRY = a.dataset.enquiry;
    try { sessionStorage.setItem('dhrovya-enquiry', a.dataset.enquiry); } catch (e) {}
  }));

  // drawing board: a soft graphite pencil
  const cv = document.getElementById('atBoard'), ctx = cv.getContext('2d');
  let last = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height, p: e.pressure || .5}; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); last = pos(e); });
  cv.addEventListener('pointermove', e => {
    if (!last) return; const p = pos(e);
    ctx.strokeStyle = 'rgba(34,32,30,.78)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 1.4 + p.p * 2.2;
    ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    for (let i = 0; i < 2; i++) { ctx.fillStyle = 'rgba(34,32,30,.18)'; ctx.fillRect(p.x + (Math.random() - .5) * 4, p.y + (Math.random() - .5) * 4, 1, 1); }
    last = p;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => last = null));
  document.getElementById('atClear').addEventListener('click', () => ctx.clearRect(0, 0, cv.width, cv.height));
})();
