/* ==========================================================================
   INTRO LOADER
   MAKE (typed, with keyboard sound) -> I and T slide in -> a tiny crew builds
   REAL -> photo stamps down -> text sinks into the background -> hero pops in.
   ========================================================================== */
(() => {
  const html = document.documentElement;
  const loader = document.getElementById('loader');
  if (!loader) return;

  const SKIP = Symbol('skip');
  let finished = false;
  let skipped = false;
  let sound = false;
  let ac = null, master = null, noiseBuf = null;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finishNow() {
    if (finished) return;
    finished = true;
    html.classList.remove('loading', 'intro-hold');
    loader.remove();
    if (ac) { try { ac.close(); } catch (e) {} }
  }

  if (reduce) { finishNow(); return; }

  try { history.scrollRestoration = 'manual'; } catch (e) {}
  scrollTo(0, 0);

  const $ = s => loader.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const chk = () => { if (skipped) throw SKIP; };
  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------------- sound (synthesised, no assets) ---------------- */
  let LEAD = 0; // ms: how early a sound must start so it is *heard* with the picture
  async function initAudio() {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = ac.createGain();
      master.gain.value = 0.7;
      master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (ac.state !== 'running') await ac.resume();
      const warm = ac.createBufferSource(); warm.buffer = ac.createBuffer(1, 1, ac.sampleRate);
      warm.connect(master); warm.start();
      LEAD = Math.min(220, ((ac.baseLatency || 0) + (ac.outputLatency || 0)) * 1000);
      sound = true;
    } catch (e) { sound = false; }
  }
  function noise(t, dur, type, freq, q, vol, rate = 1) {
    const s = ac.createBufferSource();
    s.buffer = noiseBuf; s.playbackRate.value = rate;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.2, dur + 0.05);
    return f;
  }
  function tone(t, type, f0, f1, dur, vol) {
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  /** Fire fn when an animation's own clock reaches ms, minus the audio output latency. */
  function onTime(anim, ms, fn) {
    const tick = () => {
      if (skipped || finished) return;
      if (anim.currentTime >= ms - LEAD) fn(); else requestAnimationFrame(tick);
    };
    tick();
  }
  const sfx = {
    key() { // mechanical switch: sharp click, low thock, quiet release
      if (!sound) return; const t = ac.currentTime;
      noise(t, 0.05, 'bandpass', rand(2400, 3400), 0.9, 0.55, rand(0.9, 1.2));
      tone(t, 'sine', rand(170, 210), 70, 0.07, 0.5);
      noise(t + 0.075, 0.03, 'highpass', 4200, 0.7, 0.14);
    },
    whoosh() {
      if (!sound) return; const t = ac.currentTime;
      const f = noise(t, 0.4, 'bandpass', 500, 1.2, 0.25, 0.7);
      f.frequency.setValueAtTime(400, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + 0.3);
    },
    clank() {
      if (!sound) return; const t = ac.currentTime;
      tone(t, 'triangle', rand(900, 1300), 500, 0.12, 0.22);
      noise(t, 0.08, 'highpass', 3000, 0.7, 0.3);
    },
    weld() {
      if (!sound) return; const t = ac.currentTime;
      noise(t, 0.18, 'highpass', 5200, 0.6, 0.18, rand(1, 1.6));
    },
    thud() {
      if (!sound) return; const t = ac.currentTime;
      tone(t, 'sine', 130, 34, 0.45, 0.95);
      noise(t, 0.18, 'lowpass', 500, 0.7, 0.8);
      noise(t, 0.06, 'highpass', 2500, 0.7, 0.25);
    },
    pop() {
      if (!sound) return; const t = ac.currentTime;
      tone(t, 'sine', rand(500, 800), rand(900, 1300), 0.08, 0.05);
    },
  };

  /* ---------------- the build: REAL ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const TOP = 60, H = 100;
  const rectP = (x, y, w, h) => ({ t: 'rect', a: { x, y, width: w, height: h } });
  const polyP = pts => ({ t: 'polygon', a: { points: pts } });
  const LETTERS = [
    { ox: 0, parts: [rectP(0, TOP, 11, H), rectP(0, TOP, 24, 9), rectP(15, TOP, 11, 46), rectP(0, 97, 24, 9), polyP('12,106 23,106 26,160 15,160')] },
    { ox: 32, parts: [rectP(0, TOP, 11, H), rectP(0, TOP, 20, 9), rectP(0, 106, 17, 9), rectP(0, 151, 20, 9)] },
    { ox: 58, parts: [polyP('9,60 19,60 10,160 0,160'), polyP('9,60 19,60 28,160 18,160'), rectP(6, 118, 16, 9)] },
    { ox: 92, parts: [rectP(0, TOP, 11, H), rectP(0, 151, 20, 9)] },
  ];
  const WORKER = `<g class="ld-w"><g class="ld-wb">
    <rect x="-6" y="-14" width="5" height="14" rx="1" fill="#5b6770"/><rect x="1" y="-14" width="5" height="14" rx="1" fill="#5b6770"/>
    <rect x="-8" y="-31" width="16" height="19" rx="3" fill="#FF7A1A"/><rect x="-8" y="-22" width="16" height="3" fill="#FFC83D"/>
    <line x1="6" y1="-27" x2="14" y2="-37" stroke="#FF7A1A" stroke-width="4" stroke-linecap="round"/>
    <circle cx="0" cy="-37" r="5" fill="#E8B88F"/><path d="M-7 -38a7 7 0 0 1 14 0z" fill="#FFC83D"/><rect x="-8" y="-39" width="16" height="2" rx="1" fill="#FFC83D"/>
  </g></g>`;
  const GROUND = 190, JIB = 20;

  async function buildReal() {
    const svg = $('.ld-real');
    const piecesG = svg.querySelector('#ld-pieces');
    const cablesG = svg.querySelector('#ld-cables');
    const sparksG = svg.querySelector('#ld-sparks');
    const workersG = svg.querySelector('#ld-workers');
    const trolley = svg.querySelector('#ld-trolley');
    svg.classList.add('on');

    // workers
    const workers = [0, 1, 2].map(i => {
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = WORKER;
      g.style.transform = `translate(${230 + i * 24}px, ${GROUND}px)`;
      workersG.appendChild(g);
      return { g, flip: g.querySelector('.ld-w'), x: 230 + i * 24, free: 0 };
    });

    // pieces
    const items = [];
    LETTERS.forEach(L => L.parts.forEach(p => {
      const el = document.createElementNS(NS, p.t);
      for (const k in p.a) el.setAttribute(k, p.a[k]);
      el.setAttribute('transform', `translate(${L.ox},0)`);
      el.setAttribute('class', 'ld-piece');
      piecesG.appendChild(el);
      const b = el.getBBox();
      items.push({ el, cx: L.ox + b.x + b.width / 2, top: b.y, cy: b.y + b.height / 2, ox: L.ox });
    }));

    const STEP = 250, FALL = 380, START = 500;
    let trolleyX = 0;
    items.forEach((it, i) => {
      const t0 = START + i * STEP;
      const land = t0 + FALL;
      const dropDy = JIB - it.top;

      // trolley follows
      const tdur = 200;
      trolley.animate([{ transform: `translateX(${trolleyX}px)` }, { transform: `translateX(${it.cx}px)` }],
        { duration: tdur, delay: Math.max(0, t0 - tdur), fill: 'forwards', easing: 'ease-in-out' });
      trolleyX = it.cx;

      // cable
      const cab = document.createElementNS(NS, 'line');
      cab.setAttribute('x1', it.cx); cab.setAttribute('x2', it.cx);
      cab.setAttribute('y1', JIB); cab.setAttribute('y2', it.top);
      cab.setAttribute('class', 'ld-cable');
      cablesG.appendChild(cab);
      const fallEase = 'cubic-bezier(0.4, 0, 0.2, 1)';
      cab.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(0)', opacity: 1, offset: 0.01 }, { transform: 'scaleY(1)', opacity: 1 }],
        { duration: FALL, delay: t0, easing: fallEase, fill: 'backwards' });
      cab.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: land + 60, fill: 'forwards' });

      // piece drops in on the cable
      const fall = it.el.animate([
        { transform: `translate(${it.ox}px, ${dropDy}px)`, opacity: 0 },
        { transform: `translate(${it.ox}px, ${dropDy}px)`, opacity: 1, offset: 0.01 },
        { transform: `translate(${it.ox}px, 0px)`, opacity: 1 },
      ], { duration: FALL, delay: t0, easing: fallEase, fill: 'backwards' });
      // weld flash cools to the text colour
      it.el.animate([{ fill: '#FFF3B0' }, { fill: '#FFC83D', offset: 0.25 }, { fill: 'var(--text-color)' }],
        { duration: 700, delay: land, fill: 'forwards' });

      // sparks + flash
      const sx = it.cx, sy = it.cy;
      const flash = document.createElementNS(NS, 'circle');
      flash.setAttribute('cx', sx); flash.setAttribute('cy', sy); flash.setAttribute('r', 7);
      flash.setAttribute('class', 'ld-flash');
      sparksG.appendChild(flash);
      flash.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.95, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.6)' }],
        { duration: 220, delay: land, easing: 'ease-out', fill: 'both' });
      for (let k = 0; k < 7; k++) {
        const a = rand(-Math.PI, 0.3), len = rand(14, 30);
        const ln = document.createElementNS(NS, 'line');
        ln.setAttribute('x1', sx); ln.setAttribute('y1', sy);
        ln.setAttribute('x2', sx + Math.cos(a) * 5); ln.setAttribute('y2', sy + Math.sin(a) * 5);
        ln.setAttribute('class', 'ld-spark');
        sparksG.appendChild(ln);
        ln.animate([{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 1, transform: `translate(${Math.cos(a) * len * 0.5}px, ${Math.sin(a) * len * 0.5}px)`, offset: 0.2 },
          { opacity: 0, transform: `translate(${Math.cos(a) * len}px, ${Math.sin(a) * len + 8}px)` }],
          { duration: rand(260, 380), delay: land, easing: 'ease-out', fill: 'both' });
      }
      onTime(fall, FALL + t0, () => { sfx.clank(); sfx.weld(); });

      // a worker walks over to weld it
      const w = workers[i % 3];
      const dist = Math.abs(it.cx - w.x);
      let dur = Math.min(Math.max(350, dist * 3), land - w.free);
      if (dur < 90) dur = 90;
      const leave = Math.max(w.free, land - dur - 40);
      const dir = it.cx < w.x ? -1 : it.cx > w.x ? 1 : 0;
      if (dir) w.flip.style.transform = `scaleX(${dir})`;
      w.g.animate([{ transform: `translate(${w.x}px, ${GROUND}px)` }, { transform: `translate(${it.cx}px, ${GROUND}px)` }],
        { duration: dur, delay: leave, easing: 'ease-in-out', fill: 'forwards' });
      w.x = it.cx;
      w.free = land + 120;
      // face the weld once there
      setTimeout(() => { if (!skipped) w.flip.style.transform = 'scaleX(1)'; }, land - 20);
    });

    const end = START + items.length * STEP + FALL;
    await sleep(end + 350); chk();

    // crew heads off site
    workers.forEach((w, i) => {
      w.flip.style.transform = 'scaleX(1)';
      w.g.animate([{ transform: `translate(${w.x}px, ${GROUND}px)` }, { transform: `translate(${950 + i * 40}px, ${GROUND}px)` }],
        { duration: 1000, delay: i * 90, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: 'forwards' });
    });
    trolley.animate([{ transform: `translateX(${trolleyX}px)` }, { transform: 'translateX(130px)' }], { duration: 600, fill: 'forwards', easing: 'ease-in-out' });
    await sleep(900); chk();
  }

  /* ---------------- sequence ---------------- */
  async function seq() {
    // gate
    await new Promise(res => {
      const go = async withSound => {
        if (withSound) await initAudio();
        gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => { gate.hidden = true; res(); });
      };
      $('#ld-go-sound').addEventListener('click', () => go(true));
      $('#ld-go-silent').addEventListener('click', () => go(false));
    });
    chk();
    stage.classList.add('on');
    await sleep(350); chk();

    // 1. type MAKE
    const letters = [...$('#ld-make').querySelectorAll('.ld-l')];
    const caret = document.createElement('span');
    caret.className = 'ld-caret';
    letters[0].before(caret);
    await sleep(300); chk();
    for (const l of letters) {
      sfx.key();
      if (LEAD > 8) await sleep(LEAD);
      l.classList.add('on');
      l.after(caret);
      l.animate([{ transform: 'translateY(0.05em) scale(0.97)' }, { transform: 'none' }], { duration: 130, easing: ease });
      await sleep(rand(120, 200)); chk();
    }
    await sleep(450); chk();
    caret.remove();

    // 2. I and T slide in separately
    const I = $('.ld-i'), T = $('.ld-t');
    sfx.whoosh();
    const aI = I.animate([{ transform: 'translateX(-55vw)', opacity: 0 }, { transform: 'translateX(-55vw)', opacity: 1, offset: 0.01 }, { transform: 'none', opacity: 1 }],
      { duration: 650, easing: ease, fill: 'both' });
    onTime(aI, 300, sfx.clank);
    await sleep(180); chk();
    sfx.whoosh();
    const aT = T.animate([{ transform: 'translateX(55vw)', opacity: 0 }, { transform: 'translateX(55vw)', opacity: 1, offset: 0.01 }, { transform: 'none', opacity: 1 }],
      { duration: 650, easing: ease, fill: 'both' });
    onTime(aT, 300, sfx.clank);
    await sleep(850); chk();
    I.animate([{ transform: 'translateY(0.03em)' }, { transform: 'none' }], { duration: 160 });
    T.animate([{ transform: 'translateY(0.03em)' }, { transform: 'none' }], { duration: 160 });
    await sleep(450); chk();

    // 3. the crew builds REAL
    await buildReal();
    const dot = $('.ld-dot');
    sfx.key();
    if (LEAD > 8) await sleep(LEAD);
    dot.classList.add('on');
    dot.animate([{ transform: 'translateY(-0.3em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: ease });
    await sleep(700); chk();

    // 4. photo stamps down on the text; the text sinks back into the background with it
    const light = document.body.classList.contains('theme-light');
    const portrait = document.getElementById(light ? 'editorial-portrait-color' : 'editorial-portrait-bw');
    const pr = portrait.getBoundingClientRect();
    photo.src = portrait.currentSrc || portrait.src;
    Object.assign(photo.style, { left: pr.left + 'px', top: pr.top + 'px', width: pr.width + 'px', height: pr.height + 'px', display: 'block' });

    // where the text has to settle (measured now, while the hero is still hidden)
    const heroText = document.getElementById('hero-bg-text');
    const textRect = node => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
    const hr = (() => { const r = document.createRange(); const n = heroText.firstChild; r.setStart(n, 0); r.setEnd(n, 1); return r.getBoundingClientRect(); })();
    const lr = textRect($('#ld-make .ld-l').firstChild);
    const L0 = line.getBoundingClientRect();
    // same font, weight and tracking in both, so a single scale maps one onto the other (1 on desktop)
    const sc = parseFloat(getComputedStyle(heroText).fontSize) / parseFloat(getComputedStyle(line).fontSize);
    const dx = hr.left - L0.left - sc * (lr.left - L0.left);
    const dy = hr.top - L0.top - sc * (lr.top - L0.top);
    line.style.transformOrigin = '0 0';

    const drop = photo.animate([
      { transform: 'translateY(-115vh) scale(1.3) rotate(-5deg)' },
      { transform: 'translateY(0) scale(1) rotate(0deg)' },
    ], { duration: 480, easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' });
    onTime(drop, 480, sfx.thud);
    // the text starts receding as the photo comes down, so the two read as one motion
    const crane = [...loader.querySelectorAll('.ld-crane, .ld-ground')];
    crane.forEach(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 120, fill: 'forwards' }));
    const settle = line.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: 0.07 },
    ], { duration: 1250, delay: 150, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'both' });
    await drop.finished;
    chk();
    photo.animate([{ transform: 'scale(1.025, 0.97)', transformOrigin: '50% 100%' }, { transform: 'scale(1)', transformOrigin: '50% 100%' }], { duration: 260, easing: ease });
    stage.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(7px)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 280 });
    flashEl.animate([{ opacity: 0.22 }, { opacity: 0 }], { duration: 260 });
    const rx = pr.left + pr.width / 2, ry = pr.bottom - 24;
    [0, 120].forEach(d => {
      const r = document.createElement('div');
      r.className = 'ld-ring';
      r.style.left = rx + 'px'; r.style.top = ry + 'px';
      loader.appendChild(r);
      r.animate([{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.8 }, { transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }],
        { duration: 700, delay: d, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'both' }).finished.then(() => r.remove());
    });
    await sleep(320); chk();

    // 5. hero pops in around the settling text
    const targets = [...document.querySelectorAll(
      '.navbar, .hero-intro-eyebrow, .hero-intro-name, .role-item, .hero-intro-desc, .editorial-social-link, .floating-card, .section-indicator-link, .bottom-divider'
    )];
    html.classList.add('intro-hold');
    targets.forEach(el => {
      el.animate([
        { opacity: 0, scale: 0.8, translate: '0 16px' },
        { opacity: 1, scale: 1, translate: '0 0' },
      ], { duration: 560, delay: rand(0, 1000), easing: ease, fill: 'backwards' });
    });
    for (let i = 0; i < 8; i++) setTimeout(() => { if (!skipped) sfx.pop(); }, rand(0, 1000));
    html.classList.remove('loading');
    photo.remove();
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards', easing: 'ease-out' });

    await settle.finished;
    chk();
    // hand the text over to the hero's own copy, which sits exactly under it
    heroText.animate([{ opacity: 0 }, { opacity: 0.07 }], { duration: 500, easing: 'ease-in-out' });
    html.classList.remove('intro-hold');
    await line.animate([{ opacity: 0.07 }, { opacity: 0 }], { duration: 500, easing: 'ease-in-out', fill: 'forwards' }).finished;
    await sleep(600); // let the last random pop land
    finishNow();
  }

  const gate = $('.ld-gate'), stage = $('.ld-stage'), line = $('.ld-line');
  const photo = $('.ld-photo'), bg = $('.ld-bg'), flashEl = $('.ld-flashfx');

  $('.ld-skip').addEventListener('click', () => { skipped = true; finishNow(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !finished) { skipped = true; finishNow(); } });
  $('#ld-go-sound').focus({ preventScroll: true });

  async function calibrate() {
    try {
      await document.fonts.load('700 100px "Six Caps"');
      const c = document.createElement('canvas').getContext('2d');
      c.font = '700 100px "Six Caps"';
      const cap = c.measureText('M').actualBoundingBoxAscent / 100;
      const sp = c.measureText(' ').width / 100;
      if (cap > 0.3 && cap < 1.2) loader.style.setProperty('--cap', cap.toFixed(4));
      if (sp > 0) loader.style.setProperty('--sp', (sp + 0.04).toFixed(4) + 'em');
    } catch (e) {}
  }

  calibrate().then(() => seq()).catch(e => { if (e !== SKIP) console.error(e); finishNow(); });
})();
