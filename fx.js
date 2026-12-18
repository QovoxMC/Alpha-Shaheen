(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const SEL = 'button,.btn,.icon-btn,a.grade,.side-nav a,.nav a,[role=tab],.shortcut,summary';
  const NS = 'http://www.w3.org/2000/svg';
  const RADIUS = 70, PULL = 3;
  let layer, list = [], dirty = true, px = -999, py = -999, raf = 0, hot = null;

  function color() {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    return v || '#3F6C9E';
  }
  function ensure() {
    if (layer) return layer;
    layer = document.createElementNS(NS, 'svg');
    layer.setAttribute('class', 'fx-layer');
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    return layer;
  }
  function bolt(x1, y1, x2, y2, jag, steps) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    let d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps, o = (Math.random() - 0.5) * 2 * jag;
      d += ' L' + (x1 + dx * t + nx * o).toFixed(1) + ' ' + (y1 + dy * t + ny * o).toFixed(1);
    }
    return d + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
  }
  function path(d, w, life) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', color());
    p.setAttribute('stroke-width', w);
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('class', 'fx-bolt');
    p.style.setProperty('animation-duration', life + 'ms');
    ensure().append(p);
    setTimeout(() => p.remove(), life + 40);
  }
  function arc(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) return;
    const sides = [Math.random() > 0.5 ? [r.left, r.top, r.right, r.top] : [r.right, r.bottom, r.left, r.bottom]];
    
    for (const s of sides) path(bolt(s[0], s[1], s[2], s[3], 2.2, Math.max(5, Math.round(Math.hypot(s[2] - s[0], s[3] - s[1]) / 18))), 1, 420);
  }
  function flash(t) {
    t.classList.remove('fx-flash');
    void t.offsetWidth;
    t.classList.add('fx-flash');
    setTimeout(() => t.classList.remove('fx-flash'), 320);
  }
  function refresh() {
    list = [...document.querySelectorAll(SEL)].filter(e => !e.disabled && !e.closest('[hidden]') && !e.closest('video,.pl-stage'));
    dirty = false;
  }
  function frame() {
    raf = 0;
    if (dirty) refresh();
    let best = null, bestD = RADIUS;
    for (const el of list) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -RADIUS || r.top > innerHeight + RADIUS) { if (el.__fx) { el.__fx = 0; el.style.removeProperty('--fx-x'); el.style.removeProperty('--fx-y'); el.classList.remove('fx-near'); } continue; }
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = px - Math.max(r.left, Math.min(px, r.right)), dy = py - Math.max(r.top, Math.min(py, r.bottom));
      const dist = Math.hypot(dx, dy);
      if (dist < RADIUS) {
        const k = (1 - dist / RADIUS);
        const mx = Math.max(-PULL, Math.min(PULL, (px - cx) / r.width * PULL * 2 * k));
        const my = Math.max(-PULL, Math.min(PULL, (py - cy) / r.height * PULL * 2 * k));
        el.style.setProperty('--fx-x', mx.toFixed(2) + 'px');
        el.style.setProperty('--fx-y', my.toFixed(2) + 'px');
        el.style.setProperty('--fx-k', k.toFixed(2));
        el.classList.add('fx-near');
        el.__fx = 1;
        if (dist < bestD) { bestD = dist; best = el; }
      } else if (el.__fx) {
        el.__fx = 0; el.style.removeProperty('--fx-x'); el.style.removeProperty('--fx-y'); el.classList.remove('fx-near');
      }
    }
    hot = best;
  }
  function move(e) {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function leave() { px = py = -999; if (!raf) raf = requestAnimationFrame(frame); hot = null; }
  document.addEventListener('pointerdown', e => {
    if (reduce.matches) return;
    const t = e.target instanceof Element ? e.target.closest(SEL) : null;
    if (t && !t.disabled) flash(t);
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    if (reduce.matches || !fine.matches || e.pointerType === 'touch') return;
    const t = e.target instanceof Element ? e.target.closest(SEL) : null;
    if (t && !t.disabled && !t.contains(e.relatedTarget)) arc(t);
  }, { passive: true });
  if (!reduce.matches && fine.matches) {
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
  }
  new MutationObserver(() => { dirty = true; }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
})();
