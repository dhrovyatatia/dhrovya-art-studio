/* Atelier: buttons splash with ink on hover (and on keyboard focus) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('#v-atelier .at-btn').forEach(btn => {
    const splash = (x, y) => {
      btn.querySelectorAll('.ink').forEach(el => el.remove());
      const r = btn.getBoundingClientRect(), ink = document.createElement('i');
      ink.className = 'ink'; ink.setAttribute('aria-hidden', 'true');
      // grow from the pointer; the splash box is 144% × 250% of the button, offset -22% / -75%
      ink.style.setProperty('--ox', ((x / r.width + .22) / 1.44 * 100).toFixed(1) + '%');
      ink.style.setProperty('--oy', ((y / r.height + .75) / 2.5 * 100).toFixed(1) + '%');
      ink.style.setProperty('--r', (Math.random() * 8 - 4).toFixed(1) + 'deg');
      if (Math.random() < .5) ink.classList.add('alt');            // a mirrored splash for variety
      btn.prepend(ink); ink.getBoundingClientRect(); btn.classList.add('inked');
      if (reduce) return;
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('i'), a = Math.random() * Math.PI * 2;
        d.className = 'drop'; d.setAttribute('aria-hidden', 'true');
        d.style.cssText = `--x:${x}px;--y:${y}px;--s:${(2 + Math.random() * 4).toFixed(1)}px;--tx:${(Math.cos(a) * (r.width * .6 + Math.random() * 30)).toFixed(0)}px;--ty:${(Math.sin(a) * (r.height * 1.2 + Math.random() * 24)).toFixed(0)}px`;
        btn.appendChild(d); d.addEventListener('animationend', () => d.remove());
      }
    };
    const clear = () => { btn.classList.remove('inked'); btn.querySelectorAll('.ink').forEach(el => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }); };
    btn.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; const r = btn.getBoundingClientRect(); splash(e.clientX - r.left, e.clientY - r.top); });
    btn.addEventListener('pointerleave', clear);
    btn.addEventListener('focus', () => { if (!btn.matches(':focus-visible')) return; const r = btn.getBoundingClientRect(); splash(r.width / 2, r.height / 2); });
    btn.addEventListener('blur', clear);
  });
})();
