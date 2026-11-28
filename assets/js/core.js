/* مؤثل · أدوات عامة وحفظ الحالة.
   لا يحتوي أي معادلة من معادلات مؤثل: مجاميع ونسب بسيطة وتنسيق أرقام وتواريخ فقط. */
(function (M) {
  'use strict';
  const { PF, OFFERS, SAMPLE } = M;

  /* ── التنسيق والتحويل ── */
  const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const money = (v) => nf.format(Math.round(v * 100) / 100) + ' ر.س';
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const normDigits = (s) =>
    String(s ?? '')
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
      .replace(/٫/g, '.');
  const num = (v) => {
    const x = parseFloat(normDigits(v).replace(/[٬,\s]/g, ''));
    return Number.isFinite(x) ? x : 0;
  };
  const pos = (v) => Math.max(0, num(v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const mkDate = (y, mo, d) => {
    const t = new Date(y, mo - 1, d);
    return t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === d ? iso(t) : '';
  };
  /* يقبل 2027-12-31 أو 31/12/2027 (يوم/شهر/سنة) بالأرقام العربية أو الإنجليزية، ويرجع YYYY-MM-DD أو نصاً فارغاً */
  const normDate = (v) => {
    const s = normDigits(v).trim();
    let m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) return mkDate(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) return mkDate(+m[3], +m[2], +m[1]);
    return '';
  };
  const today = () => {
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return n;
  };
  const parse = (d) => {
    const s = normDate(d);
    if (!s) return null;
    const [y, mo, dd] = s.split('-').map(Number);
    return new Date(y, mo - 1, dd);
  };
  const days = (d) => {
    const t = parse(d);
    return t ? Math.round((t - today()) / 864e5) : null;
  };
  const minusMonths = (t, m) => {
    const d = new Date(t.getFullYear(), t.getMonth() - m, 1);
    d.setDate(Math.min(t.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return d;
  };
  const sk = (n, gen) =>
    n === 0
      ? 'لا صكوك'
      : n === 1
        ? 'صك واحد'
        : n === 2
          ? gen
            ? 'صكّين'
            : 'صكّان'
          : n <= 10
            ? n + ' صكوك'
            : n + ' صكاً';
  /* «6 أشهر» لا «6 شهراً»: من 3 إلى 10 بجمع القلة، وما سواها بالمفرد المنصوب */
  const mo = (n) =>
    n === 1 ? 'شهر واحد' : n === 2 ? 'شهران' : n >= 3 && n <= 10 ? n + ' أشهر' : n + ' شهراً';
  const yrs = (n) => (n === 1 ? 'سنة واحدة' : n === 2 ? 'سنتين' : n + (n <= 10 ? ' سنوات' : ' سنة'));
  const uid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const secOf = (r) => r.sec || (OFFERS.find((o) => o.id === r.from) || {}).sec || 'غير محدد';
  const cleanRow = (r) => ({
    id: r.id || uid(),
    n: String(r.n ?? '').slice(0, 120),
    pf: PF[r.pf] ? r.pf : 'a',
    sec: String(r.sec ?? '').slice(0, 60),
    amt: r.amt === '' ? '' : pos(r.amt),
    roi: r.roi === '' ? '' : pos(r.roi),
    m: r.m === '' ? '' : Math.round(pos(r.m)),
    mat: normDate(r.mat),
    from: OFFERS.some((o) => o.id === r.from) ? r.from : null,
  });

  /* ── حفظ الحالة في متصفح الزائر فقط ── */
  const KEY = 'muathal-demo-v2';
  const state = { on: false, rows: [], favs: ['o1'], tab: 'open', pf: 'all', sort: null };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('muathal-demo-v1') || 'null');
    if (v && typeof v === 'object') {
      Object.assign(state, v);
      state.rows = Array.isArray(state.rows) ? state.rows.map(cleanRow) : [];
      state.favs = Array.isArray(state.favs) ? state.favs.filter((f) => OFFERS.some((o) => o.id === f)) : [];
    }
  } catch (e) {
    /* المتصفح يمنع التخزين: يعمل النموذج دون حفظ */
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  };
  /* أي صفحة تُفتح مباشرة تبدأ بالمحفظة الوهمية إن لم تبدأ التجربة بعد */
  const ensureStarted = () => {
    if (!state.on) {
      state.on = true;
      state.rows = SAMPLE.map((r) => ({ ...r }));
      save();
    }
  };
  const resetDemo = () => {
    state.rows = SAMPLE.map((r) => ({ ...r }));
    state.favs = ['o1'];
    state.tab = 'open';
    state.pf = 'all';
    state.sort = null;
    save();
  };

  Object.assign(M, {
    mo,
    nf,
    money,
    esc,
    normDigits,
    num,
    pos,
    pad2,
    iso,
    mkDate,
    normDate,
    today,
    parse,
    days,
    minusMonths,
    sk,
    yrs,
    uid,
    secOf,
    cleanRow,
    state,
    save,
    ensureStarted,
    resetDemo,
  });
})((window.Muathal = window.Muathal || {}));
