/* A tiny figure drifts about under its umbrella on every page. Hover to see the song; click to play or pause it. */
(() => {
  const el = document.getElementById('pp'), img = el.querySelector('img'), tip = document.getElementById('ppTip'), verb = document.getElementById('ppVerb');
  const audio = document.getElementById('ppAudio');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, H = innerHeight;
  const size = () => ({w: el.offsetWidth, h: el.offsetHeight});
  // position, velocity and a slowly wandering heading
  let x = W * .82, y = H * .3, vx = -14, vy = 6, heading = Math.PI * .9, t = 0, hold = false, last = performance.now();
  let face = -1, turn = 180, sway = 0;                   // face: 1 = right, -1 = left; turn eases between 0° and 180°
  const speed = () => (W < 640 ? 30 : 42);                 // px per second: an unhurried drift
  function place() { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (!hold && !reduce) {
      const {w, h} = size(), m = 24;
      heading += (Math.sin(t * .37) * .6 + Math.sin(t * .11 + 2) * .5) * dt;          // meander
      // steer gently back in from the edges
      const cx = W / 2 - x, cy = H / 2 - y, edge = x < m * 3 || x > W - w - m * 3 || y < 90 || y > H - h - m * 3;
      if (edge) { const want = Math.atan2(cy, cx); let d = want - heading; d = Math.atan2(Math.sin(d), Math.cos(d)); heading += d * 1.4 * dt; }
      const sp = speed();
      vx += (Math.cos(heading) * sp - vx) * .9 * dt;
      vy += (Math.sin(heading) * sp * .6 - vy) * .9 * dt;
      x += vx * dt; y += vy * dt + Math.sin(t * 1.6) * 6 * dt;                       // a little bob, like riding the air
      x = Math.min(W - w - 6, Math.max(6, x)); y = Math.min(H - h - 6, Math.max(70, y));
      if (vx < -8) face = -1; else if (vx > 8) face = 1;                              // a little hysteresis so it doesn't dither
      const want = face > 0 ? 0 : 180, k = 1 - Math.exp(-dt * 2.6);                   // ease the turn over roughly a second
      turn += (want - turn) * k;
      sway += ((Math.sin(t * 1.3) * 4 + vx * .1) - sway) * (1 - Math.exp(-dt * 4));
      img.style.setProperty('--turn', turn.toFixed(2) + 'deg');
      img.style.setProperty('--sw', sway.toFixed(2) + 'deg');
      place();
    }
    requestAnimationFrame(tick);
  }
  if (reduce) { const {w, h} = size(); x = W - w - 26; y = H - h - 90; }
  place(); requestAnimationFrame(tick);
  addEventListener('resize', () => { W = innerWidth; H = innerHeight; });

  /* the dialogue */
  function showTip() {
    const r = el.getBoundingClientRect(); tip.classList.add('on');
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = r.right + 12, top = r.top - 6;
    if (left + tw > W - 8) left = r.left - tw - 12;
    top = Math.min(H - th - 8, Math.max(8, top));
    tip.style.transform = ''; tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  const hideTip = () => tip.classList.remove('on');
  el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hold = true; showTip(); } });
  el.addEventListener('pointerleave', () => { hold = false; hideTip(); });
  el.addEventListener('focus', () => { hold = true; showTip(); });
  el.addEventListener('blur', () => { hold = false; hideTip(); });

  /* the music */
  const setState = () => {
    const on = !audio.paused;
    verb.textContent = on ? '❚❚ Pause' : '▶ Play';
    el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} music: Memories of You -Reload- (Instrumental), ATLUS Sound Team`);
  };
  el.addEventListener('click', async () => {
    try {
      if (audio.paused) { verb.textContent = 'Loading…'; audio.volume = 0; await audio.play(); fade(.55, 2600); }
      else { verb.textContent = 'Fading out…'; await fade(0, 2000); audio.pause(); }
    } catch (e) { verb.textContent = 'Couldn’t play the song'; }
    setState(); showTip(); if (!el.matches(':hover') && document.activeElement !== el) setTimeout(hideTip, 1800);
  });
  ['play', 'pause'].forEach(ev => audio.addEventListener(ev, setState));
  let fadeRaf = 0;
  // slow, eased volume curve (smoothstep on a squared scale, which the ear hears as an even swell)
  function fade(to, ms) {
    cancelAnimationFrame(fadeRaf);
    return new Promise(res => { const a = Math.sqrt(audio.volume), b = Math.sqrt(to), t0 = performance.now();
      const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = k * k * (3 - 2 * k), v = a + (b - a) * e; audio.volume = Math.min(1, Math.max(0, v * v)); k < 1 ? fadeRaf = requestAnimationFrame(step) : res(); };
      fadeRaf = requestAnimationFrame(step); });
  }
  // little notes drift up from the umbrella while the song plays
  setInterval(() => {
    if (audio.paused || reduce || document.hidden) return;
    const r = el.getBoundingClientRect(), n = document.createElement('span');
    n.className = 'pp-note'; n.textContent = Math.random() < .5 ? '♪' : '♫'; n.setAttribute('aria-hidden', 'true');
    n.style.left = (r.left + r.width * (.2 + Math.random() * .6)) + 'px'; n.style.top = (r.top - 4) + 'px'; n.style.setProperty('--nx', (Math.random() * 30 - 15).toFixed(0) + 'px');
    document.body.appendChild(n); n.addEventListener('animationend', () => n.remove());
  }, 900);
})();
