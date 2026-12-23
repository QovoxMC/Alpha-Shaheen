window.Lab = (() => {
  const CATS = [
    ['all', 'الكل'],
    ['elec', 'الكهربية والمغناطيسية'],
    ['waves', 'البصريات والموجات'],
    ['mech', 'الميكانيكا والحركة'],
    ['modern', 'الحديثة والذرية'],
    ['fluids', 'الموائع والحرارة'],
  ];

  // Unique, deduplicated HTML5 PhET Physics simulations (Arabic names + category + SVG icon id)
  const LABS = [
    // الكهربية والمغناطيسية
    { slug: 'circuit-construction-kit-dc-virtual-lab', name: 'المعمل الافتراضي للدوائر (تيار مستمر)', cat: 'elec', icon: 'bolt' },
    { slug: 'circuit-construction-kit-ac-virtual-lab', name: 'المعمل الافتراضي للدوائر (تيار متردد)', cat: 'elec', icon: 'wave' },
    { slug: 'ohms-law', name: 'قانون أوم', cat: 'elec', icon: 'gauge' },
    { slug: 'resistance-in-a-wire', name: 'مقاومة سلك كهربي', cat: 'elec', icon: 'bolt' },
    { slug: 'capacitor-lab-basics', name: 'معمل المكثفات الكهربية', cat: 'elec', icon: 'bolt' },
    { slug: 'charges-and-fields', name: 'الشحنات والمجالات الكهربية', cat: 'elec', icon: 'spark' },
    { slug: 'coulombs-law', name: 'قانون كولوم', cat: 'elec', icon: 'spark' },
    { slug: 'magnets-and-electromagnets', name: 'المغناطيس والمغناطيس الكهربي', cat: 'elec', icon: 'magnet' },
    { slug: 'magnet-and-compass', name: 'المغناطيس والبوصلة', cat: 'elec', icon: 'magnet' },
    { slug: 'faradays-electromagnetic-lab', name: 'معمل فاراداي الكهرومغناطيسي', cat: 'elec', icon: 'magnet' },
    { slug: 'faradays-law', name: 'قانون فاراداي', cat: 'elec', icon: 'bolt' },
    { slug: 'generator', name: 'المولد الكهربي (الدينامو)', cat: 'elec', icon: 'bolt' },
    { slug: 'balloons-and-static-electricity', name: 'البالونات والكهربية الساكنة', cat: 'elec', icon: 'spark' },
    { slug: 'john-travoltage', name: 'التفريغ الكهربي الساكن', cat: 'elec', icon: 'spark' },

    // البصريات والموجات
    { slug: 'geometric-optics', name: 'البصريات الهندسية (العدسات والمرايا)', cat: 'waves', icon: 'optics' },
    { slug: 'bending-light', name: 'انكسار الضوء', cat: 'waves', icon: 'optics' },
    { slug: 'color-vision', name: 'رؤية الألوان', cat: 'waves', icon: 'optics' },
    { slug: 'waves-intro', name: 'مقدمة في الموجات', cat: 'waves', icon: 'wave' },
    { slug: 'wave-on-a-string', name: 'موجة على وتر', cat: 'waves', icon: 'wave' },
    { slug: 'wave-interference', name: 'تداخل الموجات', cat: 'waves', icon: 'wave' },
    { slug: 'sound', name: 'الموجات الصوتية', cat: 'waves', icon: 'volume' },
    { slug: 'fourier-making-waves', name: 'فورييه: تكوين الموجات', cat: 'waves', icon: 'wave' },
    { slug: 'normal-modes', name: 'الأنماط الأساسية للاهتزاز', cat: 'waves', icon: 'wave' },

    // الميكانيكا والحركة
    { slug: 'projectile-motion', name: 'حركة المقذوفات', cat: 'mech', icon: 'target' },
    { slug: 'projectile-data-lab', name: 'معمل بيانات المقذوفات', cat: 'mech', icon: 'target' },
    { slug: 'forces-and-motion-basics', name: 'القوى والحركة', cat: 'mech', icon: 'gauge' },
    { slug: 'vector-addition', name: 'جمع المتجهات', cat: 'mech', icon: 'arrow-l' },
    { slug: 'friction', name: 'الاحتكاك', cat: 'mech', icon: 'flame' },
    { slug: 'collision-lab', name: 'معمل التصادمات', cat: 'mech', icon: 'target' },
    { slug: 'energy-skate-park', name: 'الطاقة الحركية وطاقة الوضع', cat: 'mech', icon: 'bolt' },
    { slug: 'balancing-act', name: 'اتزان العزوم', cat: 'mech', icon: 'scale' },
    { slug: 'gravity-force-lab', name: 'قوة الجاذبية الكونية', cat: 'mech', icon: 'orbit' },
    { slug: 'gravity-and-orbits', name: 'الجاذبية والمدارات', cat: 'mech', icon: 'orbit' },
    { slug: 'keplers-laws', name: 'قوانين كبلر', cat: 'mech', icon: 'orbit' },
    { slug: 'pendulum-lab', name: 'معمل البندول البسيط', cat: 'mech', icon: 'clock' },
    { slug: 'masses-and-springs', name: 'الكتل والنوابض (الزنبرك)', cat: 'mech', icon: 'wave' },
    { slug: 'hookes-law', name: 'قانون هوك', cat: 'mech', icon: 'gauge' },

    // الحديثة والذرية
    { slug: 'blackbody-spectrum', name: 'إشعاع الجسم الأسود', cat: 'modern', icon: 'flame' },
    { slug: 'rutherford-scattering', name: 'تجربة رذرفورد للتشتت', cat: 'modern', icon: 'atom' },
    { slug: 'build-an-atom', name: 'بناء الذرة', cat: 'modern', icon: 'atom' },
    { slug: 'build-a-nucleus', name: 'بناء النواة', cat: 'modern', icon: 'atom' },
    { slug: 'molecules-and-light', name: 'الجزيئات والضوء', cat: 'modern', icon: 'spark' },

    // الموائع والحرارة
    { slug: 'gas-properties', name: 'خواص الغازات', cat: 'fluids', icon: 'flame' },
    { slug: 'states-of-matter', name: 'حالات المادة', cat: 'fluids', icon: 'drop' },
    { slug: 'energy-forms-and-changes', name: 'أشكال الطاقة وتحولاتها', cat: 'fluids', icon: 'flame' },
    { slug: 'buoyancy', name: 'قوة الطفو', cat: 'fluids', icon: 'drop' },
    { slug: 'density', name: 'الكثافة', cat: 'fluids', icon: 'drop' },
    { slug: 'under-pressure', name: 'الضغط داخل السوائل', cat: 'fluids', icon: 'gauge' },
  ];

  // Safety deduplication by slug
  const UNIQUE_LABS = [...new Map(LABS.map(l => [l.slug, l])).values()];
  const embedUrl = slug => `https://phet.colorado.edu/sims/html/${encodeURIComponent(slug)}/latest/${encodeURIComponent(slug)}_all.html?locale=ar`;

  const svg = id => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'icon');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#' + id);
    s.append(u);
    return s;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  let mounted = false;
  let activeCat = 'all';
  let query = '';

  function openModal(lab) {
    let modal = document.getElementById('lab-modal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'lab-modal';
      modal.className = 'lab-modal';
      modal.innerHTML = '';
      const head = el('div', 'lab-modal-head');
      const titleWrap = el('div', 'lab-modal-title');
      const tIcon = el('span', 'lab-modal-icon');
      const tText = el('strong', '');
      titleWrap.append(tIcon, tText);

      const tools = el('div', 'lab-modal-tools');
      const reloadBtn = el('button', 'icon-btn');
      reloadBtn.type = 'button';
      reloadBtn.title = 'إعادة تشغيل المعمل';
      reloadBtn.setAttribute('aria-label', 'إعادة تشغيل المعمل');
      reloadBtn.append(svg('refresh'));

      const fullBtn = el('button', 'icon-btn');
      fullBtn.type = 'button';
      fullBtn.title = 'ملء الشاشة';
      fullBtn.setAttribute('aria-label', 'ملء الشاشة');
      fullBtn.append(svg('expand'));

      const closeBtn = el('button', 'icon-btn lab-close');
      closeBtn.type = 'button';
      closeBtn.title = 'إغلاق';
      closeBtn.setAttribute('aria-label', 'إغلاق');
      closeBtn.append(svg('close'));

      tools.append(reloadBtn, fullBtn, closeBtn);
      head.append(titleWrap, tools);

      const stage = el('div', 'lab-stage');
      const loader = el('div', 'lab-loader');
      loader.append(el('span', 'lab-spin'), el('span', '', 'جاري تحميل المعمل الافتراضي…'));
      const frame = document.createElement('iframe');
      frame.className = 'lab-frame';
      frame.setAttribute('allow', 'fullscreen');
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('loading', 'eager');
      frame.setAttribute('referrerpolicy', 'no-referrer');
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups');
      frame.addEventListener('load', () => { loader.hidden = true; });
      stage.append(loader, frame);

      modal.append(head, stage);
      document.body.append(modal);

      const closeClean = () => {
        if (document.fullscreenElement === modal) document.exitFullscreen?.().catch(() => {});
        frame.src = 'about:blank';
        if (modal.open) modal.close();
      };
      closeBtn.addEventListener('click', closeClean);
      modal.addEventListener('cancel', e => { e.preventDefault(); closeClean(); });
      modal.addEventListener('click', e => { if (e.target === modal) closeClean(); });
      reloadBtn.addEventListener('click', () => {
        const src = frame.dataset.src;
        if (!src) return;
        loader.hidden = false;
        frame.src = 'about:blank';
        setTimeout(() => { frame.src = src; }, 60);
      });
      fullBtn.addEventListener('click', () => {
        if (document.fullscreenElement === modal) {
          document.exitFullscreen?.().catch(() => {});
        } else {
          modal.requestFullscreen?.().catch(() => {});
        }
      });
      document.addEventListener('fullscreenchange', () => {
        fullBtn.replaceChildren(svg(document.fullscreenElement === modal ? 'shrink' : 'expand'));
      });
    }

    const tIcon = modal.querySelector('.lab-modal-icon');
    const tText = modal.querySelector('.lab-modal-title strong');
    const frame = modal.querySelector('.lab-frame');
    const loader = modal.querySelector('.lab-loader');

    tIcon.replaceChildren(svg(lab.icon));
    tText.textContent = lab.name;
    frame.title = lab.name;
    const url = embedUrl(lab.slug);
    frame.dataset.src = url;
    loader.hidden = false;
    frame.src = url;

    if (!modal.open) modal.showModal();
  }

  function render(root) {
    const grid = root.querySelector('.lab-grid');
    const countEl = root.querySelector('.lab-count');
    const q = query.trim().toLowerCase();
    const list = UNIQUE_LABS.filter(l => (activeCat === 'all' || l.cat === activeCat) && (!q || l.name.toLowerCase().includes(q)));
    if (countEl) countEl.textContent = `${list.length} معمل متاح`;
    if (!list.length) {
      grid.replaceChildren(el('p', 'empty', 'مفيش معمل مطابق لبحثك.'));
      return;
    }
    const catMap = Object.fromEntries(CATS);
    grid.replaceChildren(...list.map(lab => {
      const btn = el('button', 'lab-card');
      btn.type = 'button';
      const ic = el('span', 'lab-card-icon');
      ic.append(svg(lab.icon));
      const meta = el('div', 'lab-card-meta');
      meta.append(el('strong', '', lab.name), el('span', '', catMap[lab.cat] || 'معمل فيزياء'));
      const go = el('span', 'lab-card-open');
      go.append(svg('play'));
      btn.append(ic, meta, go);
      btn.addEventListener('click', () => openModal(lab));
      return btn;
    }));
  }

  function open(root) {
    if (!root) return;
    if (!mounted) {
      mounted = true;
      const head = el('div', 'lab-head');
      const titleBox = el('div', '');
      titleBox.append(el('h2', '', 'المعمل الافتراضي'), el('p', 'muted', 'جرّب القوانين والتجارب التفاعلية مباشرة داخل المنصة بدون الخروج لصفحة تانية.'));
      const count = el('span', 'lab-count');
      head.append(titleBox, count);

      const searchWrap = el('div', 'lab-search');
      const input = document.createElement('input');
      input.type = 'search';
      input.placeholder = 'ابحث باسم المعمل أو التجربة…';
      input.setAttribute('aria-label', 'ابحث في المعامل');
      input.addEventListener('input', () => { query = input.value; render(root); });
      searchWrap.append(input);

      const chips = el('div', 'lab-cats');
      chips.setAttribute('role', 'tablist');
      chips.setAttribute('aria-label', 'تصنيف المعامل');
      CATS.forEach(([id, label]) => {
        const b = el('button', 'chip' + (id === activeCat ? ' active' : ''), label);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(id === activeCat));
        b.addEventListener('click', () => {
          activeCat = id;
          chips.querySelectorAll('.chip').forEach(x => {
            const on = x === b;
            x.classList.toggle('active', on);
            x.setAttribute('aria-selected', String(on));
          });
          render(root);
        });
        chips.append(b);
      });

      const grid = el('div', 'lab-grid');
      root.replaceChildren(head, searchWrap, chips, grid);
    }
    render(root);
  }

  return { open, count: UNIQUE_LABS.length };
})();
