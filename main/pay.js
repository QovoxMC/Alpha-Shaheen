window.Pay = (() => {
  const STATUS = { pending: ['بانتظار المراجعة', 'warn'], approved: ['تم التفعيل', 'ok'], rejected: ['مرفوض', 'bad'] };
  let ctx = null, info = null, busy = false;
  const $ = s => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const money = n => Number(n || 0).toLocaleString('ar-EG') + ' جنيه';
  const say = (box, text, type = 'error') => { box.textContent = text; box.dataset.type = type; box.hidden = !text; };

  function compress(file, max = 1600) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const g = c.getContext('2d');
        if (!g) { URL.revokeObjectURL(url); reject(new Error('canvas')); return; }
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let out = c.toDataURL('image/jpeg', 0.85);
        if (out.length > 2500000) out = c.toDataURL('image/jpeg', 0.65);
        if (out.length > 2500000) out = c.toDataURL('image/jpeg', 0.45);
        out.length > 2700000 ? reject(new Error('size')) : resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
      img.src = url;
    });
  }

  function options() {
    const out = [{ v: 'wallet', t: 'شحن رصيد المحفظة', kind: 'wallet', id: '', price: 0 }];
    for (const c of ctx.courses()) {
      if (!c.free && c.price && !c.owned) out.push({ v: 'course:' + c.id, t: 'دورة: ' + c.title + ' — ' + money(c.price), kind: 'course', id: c.id, price: c.price });
      for (const l of c.lectures || []) if (!(l.open || l.owned) && l.price) out.push({ v: 'lecture:' + l.id, t: 'محاضرة: ' + l.title + ' — ' + money(l.price), kind: 'lecture', id: l.id, price: l.price });
    }
    return out;
  }

  function render() {
    const box = $('#pay-box');
    if (!box || !info) return;
    const opts = options();
    const num = el('div', 'pay-number');
    const digits = el('b', '', info.number || '—'); digits.dir = 'ltr';
    num.append(el('small', '', 'رقم فودافون كاش'), digits);
    if (info.number && navigator.clipboard) {
      const cp = el('button', 'btn outline small', 'نسخ الرقم'); cp.type = 'button';
      cp.addEventListener('click', () => { navigator.clipboard.writeText(info.number).then(() => { cp.textContent = 'تم النسخ'; setTimeout(() => { cp.textContent = 'نسخ الرقم'; }, 1800); }, () => {}); });
      num.append(cp);
    }
    const steps = el('ol', 'pay-steps');
    ['حوّل المبلغ على الرقم ده من فودافون كاش.', 'صوّر شاشة التحويل (الإيصال) بوضوح.', 'اختار المطلوب وارفع الإيصال هنا.', 'الإدارة بتراجع الطلب وتفعّله لك، وتشوف حالته تحت.'].forEach(t => steps.append(el('li', '', t)));
    const head = el('div', 'pay-head'); head.append(num, steps);
    if (info.note) head.append(el('p', 'muted', info.note));

    const form = el('form', 'pay-form'); form.noValidate = true;
    const field = (label, control, hint) => { const f = el('div', 'field'); const l = el('label', '', label); control.id = control.id || ('pay-' + Math.random().toString(36).slice(2, 7)); l.htmlFor = control.id; f.append(l, control); if (hint) f.append(el('span', 'hint', hint)); const e = el('span', 'error'); e.setAttribute('aria-live', 'polite'); f.append(e); return f; };
    const what = el('select'); opts.forEach(o => what.append(new Option(o.t, o.v)));
    const amount = el('input'); amount.type = 'number'; amount.min = '1'; amount.max = '50000'; amount.inputMode = 'numeric'; amount.placeholder = 'المبلغ بالجنيه'; amount.dir = 'ltr';
    const sender = el('input'); sender.type = 'tel'; sender.maxLength = 11; sender.inputMode = 'numeric'; sender.dir = 'ltr'; sender.placeholder = '01XXXXXXXXX'; sender.autocomplete = 'off';
    const ref = el('input'); ref.maxLength = 40; ref.dir = 'ltr'; ref.autocomplete = 'off'; ref.placeholder = 'رقم العملية (اختياري)';
    const file = el('input'); file.type = 'file'; file.accept = 'image/*';
    const amountField = field('المبلغ', amount, 'للشحن بس. الدورة والمحاضرة بسعرها الثابت.');
    form.append(field('عايز تدفع لإيه؟', what), amountField, field('رقم المحفظة اللي حوّلت منها', sender), field('رقم العملية', ref), field('صورة الإيصال', file, 'صورة واضحة من شاشة التحويل.'));
    const preview = el('img', 'pay-preview'); preview.alt = 'معاينة الإيصال'; preview.hidden = true; form.append(preview);
    const fb = el('p', 'alert'); fb.setAttribute('role', 'status'); fb.hidden = true;
    const submit = el('button', 'btn buy', 'إرسال الطلب'); submit.type = 'submit';
    form.append(fb, submit);

    const sync = () => { const o = opts.find(x => x.v === what.value); amountField.hidden = !o || o.kind !== 'wallet'; };
    what.addEventListener('change', sync); sync();
    let data = '';
    file.addEventListener('change', async () => {
      data = ''; preview.hidden = true; say(fb, '');
      const f = file.files && file.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { say(fb, 'اختار صورة للإيصال.'); file.value = ''; return; }
      try { data = await compress(f); preview.src = data; preview.hidden = false; } catch { say(fb, 'الصورة كبيرة أو مش مقروءة. جرّب صورة تانية.'); file.value = ''; }
    });
    const bad = (node, text) => { const e = node.closest('.field').querySelector('.error'); e.textContent = text || ''; node.setAttribute('aria-invalid', String(!!text)); return !text; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const o = opts.find(x => x.v === what.value) || opts[0];
      const amt = parseInt(amount.value, 10);
      let ok = true;
      if (o.kind === 'wallet') ok = bad(amount, amt >= 1 && amt <= 50000 ? '' : 'اكتب مبلغ من 1 لـ 50000 جنيه.') && ok; else bad(amount, '');
      ok = bad(sender, /^01[0125][0-9]{8}$/.test(sender.value.trim()) ? '' : 'رقم المحفظة 11 رقم بيبدأ بـ 01.') && ok;
      ok = bad(ref, /^[A-Za-z0-9٠-٩ _.\-]{0,40}$/.test(ref.value.trim()) ? '' : 'رقم العملية حروف وأرقام بس.') && ok;
      ok = bad(file, data ? '' : 'ارفع صورة الإيصال.') && ok;
      if (!ok) return;
      busy = true; submit.disabled = true; submit.textContent = 'جاري الإرسال...'; say(fb, '');
      const r = await ctx.api('payCreate', { token: ctx.token, kind: o.kind, id: o.id, amount: o.kind === 'wallet' ? amt : 0, sender: sender.value.trim(), ref: ref.value.trim(), image: data });
      busy = false; submit.disabled = false; submit.textContent = 'إرسال الطلب';
      if (ctx.expired(r.code)) return;
      if (!r.ok) { say(fb, ctx.message(r.code)); return; }
      say(fb, 'وصل طلبك، وهيتراجع قريب. هتشوف حالته تحت.', 'success');
      form.reset(); data = ''; preview.hidden = true; sync();
      await load(true);
    });

    const list = el('div', 'pay-list'); list.append(el('h3', '', 'طلباتي'));
    const ul = el('ul', 'mini-list');
    if (!info.items.length) ul.append(el('li', 'empty', 'لسه ماعملتش أي طلب دفع.'));
    for (const x of info.items) {
      const li = el('li'); const d = el('div');
      d.append(el('strong', '', x.title || 'شحن رصيد'), el('small', '', money(x.amount) + ' · ' + new Date(x.createdAt).toLocaleDateString('ar-EG')));
      if (x.status === 'rejected' && x.note) d.append(el('small', 'pay-note', 'السبب: ' + x.note));
      const s = STATUS[x.status] || [x.status, '']; const b = el('span', 'badge', s[0]); if (s[1]) b.dataset.tone = s[1];
      li.append(d, b); ul.append(li);
    }
    list.append(ul);
    box.replaceChildren(head, form, list);
  }

  async function load(force) {
    const box = $('#pay-box');
    if (!box || !ctx) return;
    if (info && !force) { render(); return; }
    const r = await ctx.api('payInfo', { token: ctx.token });
    if (ctx.expired(r.code)) return;
    if (!r.ok) { box.replaceChildren(el('p', 'alert', ctx.message(r.code))); return; }
    info = r; render();
  }

  return { open(c) { ctx = c; load(true); } };
})();
