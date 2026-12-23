window.Pay = (() => {
  const $ = s => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const TEXT = 'السلام عليكم، عايز أشحن المحفظة وأحصل على كود على منصة ألفا الفيزياء.';

  async function render() {
    const box = $('#pay-box');
    if (!box) return;
    const head = el('div', 'wallet-support-head');
    head.append(
      el('h3', '', 'عايز تشحن المحفظه ؟'),
      el('p', 'muted', 'تواصل معا الدعم للحصول على كود الشحن أو كود فتح المحتوى.')
    );
    const listWrap = el('div', 'wallet-support-list');
    let phones = [];
    try {
      if (window.Support && typeof Support.phones === 'function') phones = await Support.phones();
    } catch {}
    if (phones.length) {
      phones.forEach((p, i) => {
        const row = el('div', 'sc-help-row' + (i ? '' : ' main'));
        const info = el('div');
        const label = el('small', '', i ? 'رقم دعم إضافي' : 'تواصل معا الدعم عبر واتساب');
        const num = el('b', '', p); num.dir = 'ltr';
        info.append(label, num);
        const wa = el('a', 'sc-help-wa');
        wa.href = window.Rules && Rules.whatsapp ? Rules.whatsapp(p, TEXT) : 'https://wa.me/20' + String(p).slice(1) + '?text=' + encodeURIComponent(TEXT);
        wa.target = '_blank';
        wa.rel = 'noopener noreferrer';
        wa.setAttribute('aria-label', 'واتساب ' + p);
        if (window.Social && Social.icon) wa.append(Social.icon('whatsapp'));
        else wa.textContent = 'WA';
        row.append(info, wa);
        listWrap.append(row);
      });
    } else {
      const link = el('a', 'btn outline', 'تواصل معا الدعم');
      link.href = '../info/contact.html';
      listWrap.append(link);
    }
    box.replaceChildren(head, listWrap);
  }

  return { open() { render(); } };
})();
