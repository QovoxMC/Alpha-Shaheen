(() => {
  'use strict';

  const STORAGE_KEY = 'ap_snow_mode';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';

  // Natural flat-top surfaces where snow rests realistically
  const SURFACE_SELECTOR = [
    '.grade', '.course-card', '.q-card', '.lab-card', '.result-row',
    '.next-lesson', '.home-hero', '.auth-card', '.doc-part', '.stat',
    '.contact-card', '.comm-card', '.card', '.notice', '.panel-card',
    '.feature', '.faq-item', '.wallet-card', '.profile-card',
    '.pay-card', '.lecture-side', '.results-chart-card', '.home-stats > div'
  ].join(',');

  // Form inputs & textareas where snow settles lightly on the top rim
  const INPUT_SELECTOR = [
    'input[type="text"]', 'input[type="search"]', 'input[type="tel"]',
    'input[type="email"]', 'input[type="password"]', 'input[type="number"]',
    'input:not([type])', 'textarea', 'select'
  ].join(',');

  // Prominent pill/CTA buttons (e.g. أنشئ حسابك، عندي حساب) — excludes header/nav/icon/toggle buttons
  const BUTTON_SELECTOR = '.btn';

  const ALL_SELECTOR = `${SURFACE_SELECTOR},${INPUT_SELECTOR},${BUTTON_SELECTOR}`;

  // Crisp vector snowflake / slashed-snowflake SVG icons (no emojis)
  function makeSnowIcon(on) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'icon snow-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const paths = [
      'M12 2v20', 'M4.93 7l14.14 10', 'M19.07 7L4.93 17',
      'M12 2l-2.1 2.1M12 2l2.1 2.1',
      'M12 22l-2.1-2.1M12 22l2.1-2.1',
      'M4.93 7l.45 2.95M4.93 7l2.8-.95',
      'M19.07 17l-.45-2.95M19.07 17l-2.8.95',
      'M19.07 7l-2.8-.95M19.07 7l-.45 2.95',
      'M4.93 17l2.8.95M4.93 17l.45-2.95'
    ];
    for (const d of paths) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      svg.append(p);
    }
    if (!on) {
      const slash = document.createElementNS(NS, 'path');
      slash.setAttribute('d', 'M3.5 3.5l17 17');
      slash.setAttribute('stroke-width', '2.15');
      slash.setAttribute('class', 'snow-slash');
      svg.append(slash);
    }
    return svg;
  }

  // Deterministic PRNG so every surface has a unique, stable organic contour
  function seeded(seed) {
    let s = Math.abs(seed | 0) % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  /**
   * Builds a surface-hugging organic snowdrift SVG path.
   * - The bottom edge sits FLUSH on y = maxH (exactly at the element's top edge).
   * - Starts cleanly inside the element's borderTopLeftRadius / borderTopRightRadius.
   * - Top crest is an asymmetric, multi-harmonic, gently uneven powder drift
   *   (never a straight bar, never clipping under/inside the surface).
   * Returns { bodyD, crestD, glints }
   */
  function buildDriftGeometry(width, maxH, radL, radR, seed) {
    const rnd = seeded(seed);
    const w = Math.max(44, Math.round(width));
    const baseY = maxH; // exact top surface line

    // Inset slightly less than full radius so snow wraps softly around the top shoulders
    const leftInset = Math.min(w * 0.16, Math.max(1.5, radL * 0.42));
    const rightInset = Math.min(w * 0.16, Math.max(1.5, radR * 0.42));
    const span = Math.max(24, w - leftInset - rightInset);

    // Random harmonic parameters for wind-sculpted unevenness
    const p1 = rnd() * Math.PI * 2;
    const p2 = rnd() * Math.PI * 2;
    const p3 = rnd() * Math.PI * 2;
    const f1 = 1.0 + rnd() * 1.4;
    const f2 = 2.6 + rnd() * 2.2;
    const f3 = 5.2 + rnd() * 3.0;
    const lean = (rnd() - 0.5) * 0.28; // slight windward mound bias

    const segs = Math.max(10, Math.min(34, Math.round(span / 18)));
    const pts = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs; // 0 .. 1 across usable span
      const x = leftInset + t * span;

      // Soft rounded shoulders that drop cleanly onto the border line at both ends
      const env = Math.sin(t * Math.PI);
      const shoulder = Math.pow(Math.max(0, env), 0.36);

      // Multi-harmonic organic wave (asymmetric, natural wind drift)
      const bias = 1 + lean * (t - 0.5) * 2;
      const w1 = 0.58 + 0.22 * Math.sin(t * Math.PI * 2 * f1 + p1);
      const w2 = 0.14 * Math.sin(t * Math.PI * 2 * f2 + p2);
      const w3 = 0.08 * Math.sin(t * Math.PI * 2 * f3 + p3);
      const micro = (rnd() - 0.5) * 0.08;

      const hFactor = Math.max(0.24, Math.min(1.0, (w1 + w2 + w3 + micro) * bias));
      const h = (i === 0 || i === segs) ? 0 : Math.max(1.2, maxH * shoulder * hFactor);
      pts.push({ x, y: baseY - h });
    }

    // Smooth quadratic crest curve
    let crestD = `M ${pts[0].x.toFixed(1)} ${baseY.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1n = pts[i + 1];
      const mx = ((p0.x + p1n.x) / 2).toFixed(1);
      const my = ((p0.y + p1n.y) / 2).toFixed(1);
      crestD += ` Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    crestD += ` L ${last.x.toFixed(1)} ${baseY.toFixed(1)}`;

    // Closed body path: bottom edge stays flush on baseY, curving softly at the tips
    const bodyD = `${crestD} L ${pts[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;

    // Pick 1–3 subtle ice crystal glint coordinates right along the high points
    const glintCount = span > 260 ? 3 : span > 120 ? 2 : 1;
    const glints = [];
    for (let k = 0; k < glintCount; k++) {
      const idx = Math.max(2, Math.min(pts.length - 3, Math.floor((0.18 + 0.64 * rnd()) * pts.length)));
      const gp = pts[idx];
      if (baseY - gp.y >= maxH * 0.35) {
        glints.push({
          x: gp.x,
          y: gp.y + 1.0,
          phase: rnd() * Math.PI * 2,
          r: 0.75 + rnd() * 0.65
        });
      }
    }

    return { bodyD, crestD, glints };
  }

  // Runtime state
  let enabled = false;
  let running = false;
  let raf = 0;
  let startTime = 0;
  let lastFrame = 0;
  let scanTimer = 0;
  let canvas = null;
  let ctx = null;
  let capsLayer = null;
  let defsEl = null;
  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let seedSeq = 4219;

  const flakes = [];
  const bursts = [];
  const puffs = [];
  const surfaces = new Map(); // Element -> state
  const toggleButtons = [];

  function loadPref() {
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
  }
  function savePref(on) {
    try { localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch {}
  }

  function targetFlakeCount() {
    if (vw <= 640) return 38;
    if (vw <= 1024) return 60;
    return 86;
  }

  // 3-layer parallax organic snowflake (far dust, mid powder, rare crisp foreground grain)
  function createFlake(spawnY) {
    const roll = Math.random();
    const layer = roll < 0.48 ? 0 : roll < 0.84 ? 1 : 2;
    const size =
      layer === 0 ? 0.75 + Math.random() * 0.65 :
      layer === 1 ? 1.15 + Math.random() * 1.05 :
                    1.85 + Math.random() * 1.35;
    const vy =
      layer === 0 ? 15 + Math.random() * 14 :
      layer === 1 ? 26 + Math.random() * 20 :
                    40 + Math.random() * 24;
    const alpha =
      layer === 0 ? 0.24 + Math.random() * 0.22 :
      layer === 1 ? 0.48 + Math.random() * 0.26 :
                    0.72 + Math.random() * 0.26;
    const shape = Math.random() < 0.52 ? 0 : Math.random() < 0.82 ? 1 : 2; // 0: soft dot, 1: organic oval grain, 2: tiny 4-point sparkle speck
    return {
      x: Math.random() * vw,
      y: typeof spawnY === 'number' ? spawnY : -8 - Math.random() * 34,
      r: size,
      vy,
      vx: (Math.random() - 0.5) * (layer === 0 ? 7 : 13),
      amp: (layer === 0 ? 7 : layer === 1 ? 14 : 21) * (0.6 + Math.random() * 0.8),
      freq: 0.45 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.1,
      alpha,
      layer,
      shape,
      twinkle: Math.random() * Math.PI * 2
    };
  }

  function spawnBurst(x, y, width, count, strength = 1) {
    const cap = Math.min(count, Math.max(0, 220 - bursts.length));
    for (let i = 0; i < cap; i++) {
      const spread = (Math.random() - 0.5) * width;
      bursts.push({
        x: x + spread,
        y: y + (Math.random() - 0.5) * 3,
        vx: ((Math.random() - 0.5) * 56) * strength,
        vy: (-18 - Math.random() * 44) * strength,
        g: 155 + Math.random() * 90,
        r: 0.9 + Math.random() * 1.9,
        alpha: 0.82 + Math.random() * 0.18,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.88,
        spin: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4
      });
    }
  }

  function spawnPuff(x, y) {
    if (puffs.length > 40) return;
    puffs.push({
      x,
      y,
      r: 1.4,
      maxR: 4.5 + Math.random() * 3.5,
      alpha: 0.45,
      life: 0,
      maxLife: 0.34
    });
  }

  function ensureLayers() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'snow-canvas';
      canvas.className = 'snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.append(canvas);
      ctx = canvas.getContext('2d', { alpha: true });
    }
    if (!capsLayer) {
      capsLayer = document.createElement('div');
      capsLayer.id = 'snow-caps-layer';
      capsLayer.className = 'snow-caps-layer';
      capsLayer.setAttribute('aria-hidden', 'true');

      // Shared SVG gradients for 3D frosted powder depth across all caps
      defsEl = document.createElementNS(NS, 'svg');
      defsEl.setAttribute('width', '0');
      defsEl.setAttribute('height', '0');
      defsEl.style.position = 'absolute';
      defsEl.innerHTML = `
        <defs>
          <linearGradient id="snow-grad-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>
            <stop offset="52%" stop-color="#EAF3FF" stop-opacity="0.96"/>
            <stop offset="100%" stop-color="#C8DCF4" stop-opacity="0.94"/>
          </linearGradient>
          <linearGradient id="snow-grad-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/>
            <stop offset="60%" stop-color="#F2F7FD" stop-opacity="0.98"/>
            <stop offset="100%" stop-color="#D4E2F1" stop-opacity="0.96"/>
          </linearGradient>
        </defs>`;
      capsLayer.append(defsEl);
      document.body.append(capsLayer);
    }
    resize();
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas && ctx) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    positionCaps();
  }

  function isEligible(el) {
    if (!el || !el.isConnected) return false;
    const isBtn = el.matches(BUTTON_SELECTOR);
    if (el.matches('fieldset, legend, .step, .stepper') || el.closest('#snow-caps-layer, .snow-toggle, .icon-btn, nav, header, .topbar, .sidebar, .side-foot, .modal-backdrop, .toast, .auth-scene, [hidden]')) {
      return false;
    }
    if (!isBtn && el.closest('button, a')) {
      return false;
    }
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.25) return false;
    if (el.type === 'hidden' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'range' || el.type === 'color' || el.type === 'file') {
      return false;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 56 || r.height < 26) return false;
    if (r.width > vw * 0.98 && r.height > vh * 0.85) return false;
    if (r.bottom < -30 || r.top > vh + 40) return false;
    return true;
  }

  function readRadii(el) {
    const cs = getComputedStyle(el);
    const tl = parseFloat(cs.borderTopLeftRadius) || 0;
    const tr = parseFloat(cs.borderTopRightRadius) || 0;
    return { tl, tr };
  }

  function createCap(el) {
    const isInput = el.matches(INPUT_SELECTOR);
    const isBtn = !isInput && el.matches(BUTTON_SELECTOR);
    const maxH = (isInput || isBtn) ? 6.5 : 10.5;
    const seed = (seedSeq += 173);

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', isInput ? 'snow-cap snow-cap-input' : isBtn ? 'snow-cap snow-cap-btn' : 'snow-cap');
    svg.setAttribute('preserveAspectRatio', 'none');

    const body = document.createElementNS(NS, 'path');
    body.setAttribute('class', 'snow-cap-body');

    const rim = document.createElementNS(NS, 'path');
    rim.setAttribute('class', 'snow-cap-rim');

    const glintsGroup = document.createElementNS(NS, 'g');
    glintsGroup.setAttribute('class', 'snow-cap-glints');

    svg.append(body, rim, glintsGroup);
    capsLayer.append(svg);

    return {
      svg,
      body,
      rim,
      glintsGroup,
      glintsData: [],
      maxH,
      seed,
      w: 0,
      tl: -1,
      tr: -1,
      isInput,
      isBtn
    };
  }

  function jiggleCap(state, intensity = 1) {
    if (!state || !state.cap || state.level < 0.08) return;
    const now = performance.now();
    if (now - state.lastJiggle < 180) return;
    state.lastJiggle = now;

    state.cap.svg.style.setProperty('--snow-jiggle-amp', intensity.toFixed(2));
    state.cap.svg.classList.remove('snow-jiggle');
    void state.cap.svg.offsetWidth;
    state.cap.svg.classList.add('snow-jiggle');
  }

  function dropSnow(state) {
    if (!state || state.level < 0.08) return;
    const r = state.el.getBoundingClientRect();
    const count = Math.min(38, Math.max(12, Math.round((r.width / 16) * state.level)));
    spawnBurst(r.left + r.width / 2, r.top - 1, r.width * 0.9, count, 1.05);
    state.level = 0;
    state.cap.svg.style.setProperty('--snow-scale', '0.01');
    state.cap.svg.style.opacity = '0';
  }

  function attachSurface(el) {
    const cap = createCap(el);
    const state = {
      el,
      cap,
      // Start with a thin gentle dusting on enable, then build naturally as flakes land
      level: 0.14 + Math.random() * 0.16,
      targetMax: 0.88 + Math.random() * 0.12,
      growRate: cap.isInput ? 0.020 : 0.026,
      lastJiggle: 0,
      lastRect: null,
      onEnter: null,
      onClick: null,
      onInput: null
    };

    state.onEnter = () => {
      if (!enabled || state.level < 0.1) return;
      jiggleCap(state, 1);
      const r = el.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top - 1, Math.min(r.width * 0.72, 160), 6, 0.55);
      state.level = Math.max(0.05, state.level - 0.06);
    };

    state.onClick = (ev) => {
      if (!enabled || state.level < 0.1) return;
      if (!cap.isBtn && ev.target && ev.target.closest && ev.target.closest('button, a')) return;
      dropSnow(state);
    };

    el.addEventListener('pointerenter', state.onEnter, { passive: true });
    el.addEventListener('click', state.onClick, { passive: true });

    if (cap.isInput) {
      state.onInput = () => {
        if (!enabled || state.level < 0.08) return;
        jiggleCap(state, 0.75);
        const r = el.getBoundingClientRect();
        spawnBurst(r.left + r.width * (0.25 + Math.random() * 0.5), r.top - 1, 36, 3, 0.42);
      };
      el.addEventListener('input', state.onInput, { passive: true });
    }

    surfaces.set(el, state);
  }

  function detachSurface(el) {
    const state = surfaces.get(el);
    if (!state) return;
    el.removeEventListener('pointerenter', state.onEnter);
    el.removeEventListener('click', state.onClick);
    if (state.onInput) el.removeEventListener('input', state.onInput);
    state.cap.svg.remove();
    surfaces.delete(el);
  }

  function scanSurfaces() {
    if (!capsLayer || !enabled) return;
    const maxCaps = vw <= 768 ? 22 : 40;
    const seen = new Set();
    const candidates = document.querySelectorAll(ALL_SELECTOR);
    for (const el of candidates) {
      if (seen.size >= maxCaps) break;
      if (!isEligible(el)) continue;
      seen.add(el);
      if (!surfaces.has(el)) attachSurface(el);
    }
    for (const [el] of surfaces) {
      if (!seen.has(el)) detachSurface(el);
    }
    positionCaps();
  }

  function rebuildCapSvg(state, w, tl, tr) {
    const { cap } = state;
    const h = cap.maxH;
    cap.w = w;
    cap.tl = tl;
    cap.tr = tr;

    const { bodyD, crestD, glints } = buildDriftGeometry(w, h, tl, tr, cap.seed);
    cap.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    cap.body.setAttribute('d', bodyD);
    cap.rim.setAttribute('d', crestD);

    // Render subtle ice-crystal glints along the ridge
    cap.glintsGroup.innerHTML = '';
    cap.glintsData = glints.map((g) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', g.x.toFixed(1));
      c.setAttribute('cy', g.y.toFixed(1));
      c.setAttribute('r', g.r.toFixed(2));
      c.setAttribute('class', 'snow-glint');
      cap.glintsGroup.append(c);
      return { el: c, phase: g.phase };
    });
  }

  function positionCaps(nowSec) {
    if (!capsLayer) return;
    const sidebarOpen = !!document.querySelector('.sidebar.open');
    for (const [el, state] of surfaces) {
      if (sidebarOpen) {
        state.cap.svg.style.opacity = '0';
        continue;
      }
      if (!el.isConnected) { detachSurface(el); continue; }
      const r = el.getBoundingClientRect();
      state.lastRect = r;

      if (r.width < 44 || r.bottom < -30 || r.top > vh + 30) {
        state.cap.svg.style.opacity = '0';
        continue;
      }

      const w = Math.max(44, Math.round(r.width));
      const { tl, tr } = readRadii(el);
      if (Math.abs(w - state.cap.w) > 2 || Math.abs(tl - state.cap.tl) > 1 || Math.abs(tr - state.cap.tr) > 1) {
        rebuildCapSvg(state, w, tl, tr);
      }

      // CRITICAL: Bottom edge of SVG (y = maxH) sits FLUSH on r.top (+0.5px anti-alias kiss)
      // so the snow ALWAYS starts ON TOP of the surface and rises upward — never from underneath!
      const h = state.cap.maxH;
      const x = r.left;
      const y = r.top - h + 0.5;
      const sy = state.level <= 0.02 ? 0.01 : (0.58 + 0.42 * state.level);
      const op = state.level <= 0.02 ? 0 : Math.min(1, state.level * 2.1);

      state.cap.svg.style.width = `${w}px`;
      state.cap.svg.style.height = `${h}px`;

      const tx = `${x.toFixed(1)}px`;
      const ty = `${y.toFixed(1)}px`;
      const syStr = sy.toFixed(3);
      state.cap.svg.style.setProperty('--tx', tx);
      state.cap.svg.style.setProperty('--ty', ty);
      state.cap.svg.style.setProperty('--snow-scale', syStr);
      state.cap.svg.style.transform = `translate3d(${tx}, ${ty}, 0) scaleY(${syStr})`;
      state.cap.svg.style.opacity = op.toFixed(2);

      // Soft twinkling sparkle on ice crystals
      if (typeof nowSec === 'number' && state.level > 0.35) {
        for (const g of state.cap.glintsData) {
          const twinkle = Math.max(0, Math.sin(nowSec * 1.9 + g.phase));
          const op = Math.pow(twinkle, 6) * 0.9;
          g.el.setAttribute('opacity', op.toFixed(2));
        }
      }
    }
  }

  function drawFlake(f, baseRgb, nowSec) {
    const twinkle = f.shape === 2 ? (0.65 + 0.35 * Math.sin(nowSec * 3.1 + f.twinkle)) : 1;
    const a = f.alpha * twinkle;
    ctx.fillStyle = `rgba(${baseRgb}, ${a.toFixed(3)})`;

    if (f.shape === 0) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.shape === 1) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r * 1.15, f.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Delicate 4-point crystalline speck (NOT an emoji — tiny 2px crisp sparkle)
      const s = f.r * 1.25;
      const t = f.r * 0.38;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(t, -t);
      ctx.lineTo(s, 0);
      ctx.lineTo(t, t);
      ctx.lineTo(0, s);
      ctx.lineTo(-t, t);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-t, -t);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function step(now) {
    if (!running || !ctx) return;
    const dt = Math.min(0.05, Math.max(0.008, (now - lastFrame) / 1000));
    lastFrame = now;
    const elapsed = (now - startTime) / 1000;

    ctx.clearRect(0, 0, vw, vh);

    // Smooth gradual wind field that breathes slowly left and right
    const wind = Math.sin(elapsed * 0.34) * 14 + Math.sin(elapsed * 0.17 + 1.4) * 8;

    // Gentle gradual ramp-up over ~5.5 seconds when enabled
    if (enabled) {
      const ramp = Math.min(1, elapsed / 5.5);
      const desired = Math.max(6, Math.round(targetFlakeCount() * ramp));
      if (flakes.length < desired && Math.random() < 0.38 + ramp * 0.45) {
        flakes.push(createFlake());
      }
    }

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const baseRgb = isLight ? '255, 255, 255' : '240, 247, 255';

    // Update & render ambient 3-layer flakes + real landing accumulation on surfaces
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      const layerWind = f.layer === 0 ? 0.35 : f.layer === 1 ? 0.72 : 1.08;
      f.y += f.vy * dt;
      f.phase += f.freq * dt;
      f.rot += f.rotSpeed * dt;
      f.x += (f.vx + wind * layerWind + Math.sin(f.phase) * f.amp * 0.25) * dt;

      if (f.x < -16) f.x = vw + 12;
      if (f.x > vw + 16) f.x = -12;

      // Hit-test foreground/mid flakes against visible surface top edges so snow settles naturally
      let landed = false;
      if (enabled && f.layer >= 1 && surfaces.size > 0) {
        for (const [, state] of surfaces) {
          const r = state.lastRect;
          if (!r || r.top < 0 || r.top > vh) continue;
          if (f.x >= r.left + 4 && f.x <= r.right - 4 && f.y >= r.top - 4 && f.y <= r.top + 3.5) {
            if (state.level < state.targetMax) {
              state.level = Math.min(state.targetMax, state.level + (state.cap.isInput ? 0.018 : 0.022));
            }
            if (Math.random() < 0.35) spawnPuff(f.x, r.top - state.level * state.cap.maxH * 0.45);
            landed = true;
            break;
          }
        }
      }

      if (landed || f.y > vh + 14) {
        if (enabled) {
          flakes[i] = createFlake(-10 - Math.random() * 24);
        } else {
          flakes.splice(i, 1);
        }
        continue;
      }

      drawFlake(f, baseRgb, elapsed);
    }

    // Gentle landing puffs
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) { puffs.splice(i, 1); continue; }
      const k = p.life / p.maxLife;
      const rad = p.r + (p.maxR - p.r) * k;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${baseRgb}, ${(p.alpha * (1 - k)).toFixed(3)})`;
      ctx.fill();
    }

    // Update & render interactive burst snow particles (hover / click / typing)
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife || b.y > vh + 24) {
        bursts.splice(i, 1);
        continue;
      }
      b.vy += b.g * dt;
      b.vx += (wind * 0.5 - b.vx * 0.65) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.spin += b.rotSpeed * dt;
      const fade = 1 - b.life / b.maxLife;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.spin);
      ctx.fillStyle = `rgba(${baseRgb}, ${(b.alpha * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 1.1, b.r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Smooth ambient baseline buildup + gentle melt on disable
    for (const [, state] of surfaces) {
      if (enabled) {
        if (state.level < state.targetMax) {
          state.level = Math.min(state.targetMax, state.level + state.growRate * dt);
        }
      } else {
        state.level = Math.max(0, state.level - 0.85 * dt);
      }
    }

    positionCaps(elapsed);

    // Stop cleanly when toggled off and all snow has drifted away (0% idle CPU)
    if (!enabled && flakes.length === 0 && bursts.length === 0 && puffs.length === 0) {
      let anyCap = false;
      for (const [, s] of surfaces) { if (s.level > 0.01) { anyCap = true; break; } }
      if (!anyCap) {
        stopLoop();
        return;
      }
    }

    raf = requestAnimationFrame(step);
  }

  function startLoop() {
    if (running || REDUCED.matches) return;
    ensureLayers();
    running = true;
    startTime = performance.now();
    lastFrame = startTime;
    scanSurfaces();
    clearInterval(scanTimer);
    scanTimer = setInterval(scanSurfaces, 1400);
    raf = requestAnimationFrame(step);
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(raf);
    clearInterval(scanTimer);
    scanTimer = 0;
    if (ctx) ctx.clearRect(0, 0, vw, vh);
    for (const [el] of [...surfaces]) detachSurface(el);
  }

  function updateButtons() {
    for (const btn of toggleButtons) {
      btn.classList.toggle('snow-active', enabled);
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const label = enabled ? 'إيقاف وضع الثلج' : 'تشغيل وضع الثلج';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      const oldIcon = btn.querySelector('.snow-icon');
      if (oldIcon) oldIcon.replaceWith(makeSnowIcon(enabled));
      const txt = btn.querySelector('.snow-btn-text');
      if (txt) txt.textContent = enabled ? 'إيقاف الثلج' : 'وضع الثلج';
    }
  }

  function setEnabled(on, persist = true) {
    enabled = !!on;
    document.documentElement.classList.toggle('snow-mode', enabled);
    if (persist) savePref(enabled);
    updateButtons();
    if (enabled) {
      if (!running) startLoop();
      else scanSurfaces();
    } else if (!running && capsLayer) {
      stopLoop();
    }
  }

  function injectToggleButtons() {
    const themeBtns = document.querySelectorAll('[data-theme-toggle]');
    for (const tBtn of themeBtns) {
      if (tBtn.dataset.snowAttached === '1') continue;
      tBtn.dataset.snowAttached = '1';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = tBtn.className.replace(/\btop-theme\b/g, '').trim() + ' snow-toggle';
      btn.setAttribute('data-snow-toggle', '');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'تشغيل وضع الثلج');
      btn.setAttribute('title', 'تشغيل وضع الثلج');

      const hasText = tBtn.textContent.trim().length > 0 && tBtn.classList.contains('side-action');
      btn.append(makeSnowIcon(false));
      if (hasText) {
        const span = document.createElement('span');
        span.className = 'snow-btn-text';
        span.textContent = 'وضع الثلج';
        btn.append(span);
      }

      btn.addEventListener('click', () => setEnabled(!enabled, true));
      tBtn.insertAdjacentElement('afterend', btn);
      toggleButtons.push(btn);
    }
    updateButtons();
  }

  function onResize() {
    if (running) resize();
  }

  function onScroll() {
    if (running) positionCaps();
  }

  function onVisibility() {
    if (document.hidden && running) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!document.hidden && running && !raf) {
      lastFrame = performance.now();
      raf = requestAnimationFrame(step);
    }
  }

  function init() {
    injectToggleButtons();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (loadPref() && !REDUCED.matches) {
      setEnabled(true, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
