/* ======================================================================
   SENDING ENQUIRIES
   On your own deployed site, set CORRESPONDENCE_ENDPOINT to a form service
   that accepts multipart uploads (e.g. a Formspree or Web3Forms endpoint).
   Inside the Claude-hosted page, enquiries are saved to the page's own
   database instead. With neither available, the page says so honestly.
   ====================================================================== */
const CORRESPONDENCE_ENDPOINT = '';

(() => {
  const root = document.getElementById('v-correspondence'); if (!root) return;
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* reveals + light parallax */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  root.querySelectorAll('.rv,.draw,.co-hero').forEach(el => reduce ? el.classList.add('in') : io.observe(el));
  const pars = [...root.querySelectorAll('[data-par]')]; let praf = 0;
  addEventListener('scroll', () => { if (praf || reduce) return; praf = requestAnimationFrame(() => { praf = 0; if (root.hidden) return;
    pars.forEach(el => el.style.setProperty('--par', (-(el.parentElement.getBoundingClientRect().top) * +el.dataset.par).toFixed(1))); }); }, {passive: true});
  root.querySelectorAll('[data-scroll]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $(a.getAttribute('href').slice(1)).scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }));

  /* enquiry type (pre-selected from the Atelier buttons) */
  let kind = 'commission';
  const chips = [...root.querySelectorAll('.co-chip')];
  const setKind = k => { kind = k; chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.kind === k)); };
  chips.forEach(c => c.addEventListener('click', () => setKind(c.dataset.kind)));

  /* ink splash: the button floods with ink from where the pointer enters, and a few drops fly off */
  chips.forEach(c => {
    const clip = document.createElement('span'); clip.className = 'ink-clip'; clip.setAttribute('aria-hidden', 'true'); c.prepend(clip);
    let ink = null;
    c.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      ink = document.createElement('span'); ink.className = 'ink';
      ink.style.cssText = `left:${x}px;top:${y}px;--d:${far * 8}px;--r:${Math.random() * 360}deg`;
      clip.appendChild(ink); ink.getBoundingClientRect(); c.classList.add('inked');
      if (reduce) return;
      for (let i = 0; i < 7; i++) {
        const d = document.createElement('span'), a = Math.random() * Math.PI * 2, dist = 18 + Math.random() * 34;
        d.className = 'drop';
        d.style.cssText = `--x:${x}px;--y:${y}px;--s:${(2 + Math.random() * 4).toFixed(1)}px;--tx:${(Math.cos(a) * (dist + r.width / 2)).toFixed(0)}px;--ty:${(Math.sin(a) * (dist + r.height / 2)).toFixed(0)}px`;
        c.appendChild(d); d.addEventListener('animationend', () => d.remove());
      }
    });
    c.addEventListener('pointerleave', () => {
      c.classList.remove('inked');
      clip.querySelectorAll('.ink').forEach(el => { el.classList.add('out'); setTimeout(() => el.remove(), 500); });
    });
  });
  const fromAtelier = () => {
    if (location.hash !== '#correspondence') return;
    let k = window.DHROVYA_ENQUIRY; try { k = k || sessionStorage.getItem('dhrovya-enquiry'); } catch (e) {}
    if (k && chips.some(c => c.dataset.kind === k)) setKind(k);
  };
  addEventListener('hashchange', fromAtelier); fromAtelier();

  /* ---------- reference moodboard ---------- */
  const refs = []; const MAX = 8;
  const pins = $('coPins'), drop = $('coDrop'), input = $('coFiles');
  function addFiles(list) {
    [...list].filter(f => f.type.startsWith('image/')).forEach(f => {
      if (refs.length >= MAX) return;
      const ref = {file: f, url: URL.createObjectURL(f), id: Math.random().toString(36).slice(2)};
      refs.push(ref);
      const el = document.createElement('figure'); el.className = 'co-pin'; el.style.setProperty('--r', (Math.random() * 6 - 3).toFixed(1) + 'deg'); el.style.margin = '0';
      el.innerHTML = '<span class="tape"></span><img alt=""><span class="nm"></span><button type="button" aria-label="Remove">×</button>';
      el.querySelector('img').src = ref.url; el.querySelector('img').alt = 'Reference: ' + f.name; el.querySelector('.nm').textContent = f.name;
      el.querySelector('button').addEventListener('click', () => { URL.revokeObjectURL(ref.url); refs.splice(refs.indexOf(ref), 1); el.remove(); });
      pins.appendChild(el);
    });
    input.value = '';
  }
  input.addEventListener('change', () => addFiles(input.files));
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));

  /* ---------- drawing canvas ---------- */
  const cv = $('coCanvas'), ctx = cv.getContext('2d');
  const st = {tool: 'pencil', color: '#1b1a18', size: 4, drawn: false};
  const undo = [], redo = [];
  const snap = () => ctx.getImageData(0, 0, cv.width, cv.height);
  const syncHist = () => { $('coUndo').disabled = !undo.length; $('coRedo').disabled = !redo.length; };
  function fitCanvas() {                       // keep a sensible resolution for the shape on screen
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const w = Math.round(Math.min(1600, r.width * Math.min(2, devicePixelRatio || 1))), h = Math.round(w * r.height / r.width);
    if (w === cv.width && h === cv.height) return;
    const keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; keep.getContext('2d').drawImage(cv, 0, 0);
    cv.width = w; cv.height = h; ctx.drawImage(keep, 0, 0, w, h); undo.length = redo.length = 0; syncHist();
  }
  root.querySelectorAll('.co-tool[data-tool]').forEach(b => b.addEventListener('click', () => { st.tool = b.dataset.tool; root.querySelectorAll('.co-tool[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  root.querySelectorAll('.co-sw').forEach(b => b.addEventListener('click', () => { st.color = b.dataset.color; root.querySelectorAll('.co-sw').forEach(x => x.setAttribute('aria-pressed', x === b)); if (st.tool === 'eraser') root.querySelector('[data-tool="pencil"]').click(); }));
  $('coSizeR').addEventListener('input', e => st.size = +e.target.value);
  let last = null;
  const P = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height, p: e.pointerType === 'mouse' ? .5 : (e.pressure || .5)}; };
  cv.addEventListener('pointerdown', e => { fitCanvas(); cv.setPointerCapture(e.pointerId); undo.push(snap()); if (undo.length > 30) undo.shift(); redo.length = 0; syncHist(); last = P(e); stroke(last, last); });
  cv.addEventListener('pointermove', e => { if (!last) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => { const p = P(ev); stroke(last, p); last = p; }); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => last = null));
  function stroke(a, b) {
    const k = cv.width / 1000;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.tool === 'eraser') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = st.size * 3 * k; ctx.strokeStyle = '#000'; }
    else if (st.tool === 'brush') { ctx.strokeStyle = st.color; ctx.globalAlpha = .9; ctx.lineWidth = st.size * 2.2 * k * (.6 + b.p); }
    else { ctx.strokeStyle = st.color; ctx.globalAlpha = .82; ctx.lineWidth = Math.max(1, st.size * .7 * k * (.7 + b.p * .6)); }
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + .01, b.y); ctx.stroke();
    if (st.tool === 'pencil') { ctx.globalAlpha = .25; ctx.fillStyle = st.color; for (let i = 0; i < 3; i++) ctx.fillRect(b.x + (Math.random() - .5) * st.size * 1.6 * k, b.y + (Math.random() - .5) * st.size * 1.6 * k, k, k); }
    ctx.restore(); st.drawn = true;
  }
  $('coUndo').addEventListener('click', () => { if (!undo.length) return; redo.push(snap()); ctx.putImageData(undo.pop(), 0, 0); syncHist(); });
  $('coRedo').addEventListener('click', () => { if (!redo.length) return; undo.push(snap()); ctx.putImageData(redo.pop(), 0, 0); syncHist(); });
  $('coClear').addEventListener('click', () => { undo.push(snap()); redo.length = 0; ctx.clearRect(0, 0, cv.width, cv.height); st.drawn = false; syncHist(); });
  $('coGrid').addEventListener('click', e => { const on = $('coPaper').classList.toggle('grid'); e.currentTarget.setAttribute('aria-pressed', on); });
  function sketchBlob() {                      // the drawing on its ivory paper, as a PNG
    const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
    const o = out.getContext('2d'); o.fillStyle = '#fbf8f1'; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, 0, 0);
    return new Promise(r => out.toBlob(r, 'image/png'));
  }
  const use = n => (window.claude && window.claude.use) ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  $('coSave').addEventListener('click', async () => {
    const blob = await sketchBlob(), msg = $('coSaveMsg');
    const dl = await Promise.race([use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]);
    try {
      if (dl) { await dl.save({filename: 'dhrovya-sketch.png', data: blob}); msg.textContent = 'Saved.'; return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dhrovya-sketch.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg.textContent = 'Download started.';
    } catch (e) { msg.textContent = 'The download was not saved.'; }
  });

  /* ---------- validation + submission ---------- */
  const form = $('coForm'), status = $('coStatus'), send = $('coSend');
  const say = (txt, cls, html) => { status.className = 'co-status ' + (cls || ''); if (html) status.innerHTML = html; else status.textContent = txt; };
  function validate() {
    let ok = true;
    const check = (id, test, msg) => { const f = $(id).closest('.co-f'), e = f.querySelector('.err'); const bad = !test($(id).value.trim()); f.classList.toggle('bad', bad); e.textContent = bad ? msg : ''; if (bad && ok) { $(id).focus(); ok = false; } };
    check('coName', v => v.length > 1, 'Please tell me your name.');
    check('coEmail', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please add an email address I can reply to.');
    check('coDesc', v => v.length > 4, 'A few words about the idea, please.');
    return ok;
  }
  function payload() {
    const v = id => $(id).value.trim();
    return {kind, name: v('coName'), email: v('coEmail'), location: v('coLoc'), instagram: v('coIg'), artworkType: v('coType'), medium: v('coMedium'),
      description: v('coDesc'), size: v('coSize'), budget: v('coBudget'), timeline: v('coTime'), sentAt: new Date().toISOString()};
  }
  async function shrink(blob, max = 900, q = .72) {   // compressed copy, used when files must travel inside the saved enquiry
    const bmp = await createImageBitmap(blob); const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }
  async function viaEndpoint(data, sketch) {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    fd.append('_subject', `DHROVYA enquiry — ${data.kind} — ${data.name}`);
    refs.forEach((r, i) => fd.append('references', r.file, r.file.name || `reference-${i + 1}`));
    if (sketch) fd.append('sketch', sketch, 'sketch.png');
    const res = await fetch(CORRESPONDENCE_ENDPOINT, {method: 'POST', body: fd, headers: {Accept: 'application/json'}});
    if (!res.ok) throw new Error('The form service answered ' + res.status);
  }
  async function viaArtifact(data, sketch) {
    const wait = p => Promise.race([p, new Promise(r => setTimeout(() => r(null), 8000))]);
    const [db, user] = await Promise.all([wait(use('db')), wait(use('user'))]);
    if (!db || !user) return false;
    let uid; try { uid = await user.id(); } catch (e) { return false; }
    if (!uid) return false;
    const assets = await wait(use('assets'));
    const files = [...refs.map(r => ({blob: r.file, name: r.file.name})), ...(sketch ? [{blob: sketch, name: 'sketch.png', sketch: true}] : [])];
    data.references = []; data.sketch = null;
    for (const f of files) {
      let entry = {name: f.name};
      try { if (assets) { const a = await assets.upload(f.blob); entry.assetId = a.id; entry.url = a.url; } } catch (e) {}
      if (!entry.assetId) entry.image = await shrink(f.blob, f.sketch ? 900 : 600, .62);
      if (f.sketch) data.sketch = entry; else data.references.push(entry);
    }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await db.collection(`enquiries/${uid}/items`).doc(id).set(data); }
    catch (e) { return false; }   // e.g. a view-only visitor: fall back to email, never a false success
    return true;
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate()) { say('A couple of details are missing above.', 'bad'); return; }
    send.disabled = true; say('Sending…');
    const data = payload(), sketch = st.drawn ? await sketchBlob() : null;
    try {
      let sent = false;
      if (CORRESPONDENCE_ENDPOINT) { await viaEndpoint(data, sketch); sent = true; }
      else sent = await viaArtifact(data, sketch);
      if (sent) {
        say('Your idea has found its way here. Thank you for reaching out – I’ll be in touch soon.', 'ok');
        form.reset(); refs.splice(0).forEach(r => URL.revokeObjectURL(r.url)); pins.textContent = ''; ctx.clearRect(0, 0, cv.width, cv.height); st.drawn = false; undo.length = redo.length = 0; syncHist();
      } else {
        const body = encodeURIComponent(`${data.description}\n\nType: ${data.artworkType}${data.medium ? '\nMedium: ' + data.medium : ''}${data.size ? '\nSize: ' + data.size : ''}${data.budget ? '\nBudget: ' + data.budget : ''}${data.timeline ? '\nTimeline: ' + data.timeline : ''}\n\n— ${data.name}${data.instagram ? ' (' + data.instagram + ')' : ''}`);
        say('', 'bad', `Your enquiry hasn’t been sent — sending isn’t available from this page right now. You can <a href="mailto:dhrovya@gmail.com?subject=${encodeURIComponent('Enquiry — ' + data.kind)}&body=${body}">email it instead</a> (dhrovya@gmail.com); please attach your references${sketch ? ' and your sketch (use “PNG ↓” to save it)' : ''} to that email.`);
      }
    } catch (err) {
      say('', 'bad', `Something went wrong and your enquiry wasn’t sent. Please try again, or write to <a href="mailto:dhrovya@gmail.com">dhrovya@gmail.com</a>.`);
    }
    send.disabled = false;
  });

  /* ---------- closing signature, written as it comes into view ---------- */
  const heroSig = document.getElementById('sig');
  if (heroSig) {
    $('coSigSlot').outerHTML = heroSig.outerHTML.replace('id="sig"', 'id="coSig"').replace(/sigMask/g, 'sigMask3').replace('class="sig"', 'class="sig co-sig"')
      .replace('role="img" aria-label="Dhrovya"', 'role="img" aria-label="Signed, Dhrovya"');
    const svg = $('coSig'), paths = [...svg.querySelectorAll('mask path')], img = svg.querySelector('image');
    const sio = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; sio.disconnect();
      if (reduce) { img.removeAttribute('mask'); return; }
      for (const p of paths) { p.style.visibility = 'visible'; await p.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 200 + +p.dataset.len * .6, easing: 'cubic-bezier(.5,.08,.3,1)', fill: 'forwards'}).finished; await new Promise(r => setTimeout(r, 100)); }
      img.removeAttribute('mask');
    }, {threshold: .5});
    sio.observe(svg);
  }
})();
