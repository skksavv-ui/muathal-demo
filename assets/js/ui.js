/* مؤثل · عناصر الواجهة المشتركة: سُلَّم الاستحقاقات، النوافذ، التنبيهات، زر «ابدأ من جديد». */
(function (M) {
  'use strict';
  const { esc, money, nf, pos, parse, today, sk } = M;

  /* ═══ رابط نموذج الرأي ═══
     ضع رابط نموذجك (Google Forms أو غيره) بين علامتي التنصيص في السطر التالي، ثم احفظ.
     يظهر عندها: زر في القائمة الجانبية، ورابط في الصفحة الأولى، وتذكير واحد بعد تجربة ثلاث صفحات.
     اتركه فارغاً '' لإخفاء كل ذلك. */
  const FEEDBACK_URL = 'https://forms.gle/Ry3igvFEQqesMCgJ9';

  M.CONFIG = Object.assign({ feedbackUrl: FEEDBACK_URL }, window.MUATHAL_CONFIG || {});

  const $ = (q) => document.querySelector(q);
  M.$ = $;

  /* ── سُلَّم الاستحقاقات: كل صك دائرة بحجم مبلغه على خط يبدأ باليوم من اليمين ── */
  let ladderObserver = null;
  M.ladder = function (svg, rows) {
    if (ladderObserver) {
      ladderObserver.disconnect();
      ladderObserver = null;
    }
    if (!svg) return;
    const R = rows
      .map((r) => ({ ...r, t: parse(r.mat) }))
      .filter((r) => r.t)
      .sort((a, b) => a.t - b.t);
    svg.setAttribute('role', 'img');
    svg.setAttribute(
      'aria-label',
      R.length
        ? `سلّم الاستحقاقات: ${sk(R.length)} من ${R[0].mat} إلى ${R[R.length - 1].mat}`
        : 'سلّم الاستحقاقات فارغ',
    );
    const draw = () => {
      const W = svg.clientWidth,
        H = svg.clientHeight;
      if (!W) return;
      const narrow = W < 520,
        pd = narrow ? 18 : 40,
        t0 = today();
      const last = R.length ? R[R.length - 1].t : t0;
      const t1 = new Date(Math.max(+last + 75 * 864e5, +t0 + 400 * 864e5));
      const x = (t) => W - pd - ((t - t0) / (t1 - t0)) * (W - 2 * pd);
      const ax = H - 30,
        maxA = Math.max(1, ...R.map((r) => pos(r.amt)));
      const dim = 'rgba(255,255,255,.35)',
        lab = '#B9C6DE';
      let s = `<line x1="${pd - 10}" x2="${W - pd + 6}" y1="${ax}" y2="${ax}" stroke="${dim}" stroke-width="1.5"/>`;
      for (let y = t0.getFullYear() + 1; y <= t1.getFullYear(); y++) {
        const xx = x(new Date(y, 0, 1));
        if (xx < pd - 4) continue;
        s += `<line x1="${xx}" x2="${xx}" y1="${ax - 5}" y2="${ax + 5}" stroke="${dim}"/><text x="${xx}" y="${ax + 22}" fill="${lab}" font-size="12" text-anchor="middle" font-family="Noto Kufi Arabic">${y}</text>`;
      }
      const lanes = [],
        gap = narrow ? 40 : 64;
      R.forEach((r, i) => {
        const xx = Math.max(pd - 12, x(r.t)),
          rad = 7 + Math.sqrt(pos(r.amt) / maxA) * (narrow ? 10 : 15);
        let L = lanes.findIndex((v) => v - xx > gap);
        if (L < 0) L = lanes.length < 3 ? lanes.length : i % 3;
        lanes[L] = xx;
        const cy = ax - 38 - L * 48,
          past = r.t < t0;
        s += `<g class="grow" style="animation-delay:${i * 70}ms;transform-box:fill-box"><line x1="${xx}" x2="${xx}" y1="${cy + rad}" y2="${ax}" stroke="${dim}" stroke-dasharray="2 3"/><circle cx="${xx}" cy="${cy}" r="${rad}" fill="${past ? '#F9751B' : '#fff'}"><title>${esc(r.n)} · ${r.mat} · ${money(pos(r.amt))}</title></circle>${narrow ? '' : `<text x="${xx}" y="${cy - rad - 7}" fill="#fff" font-size="12.5" text-anchor="middle" font-weight="500">${nf.format(pos(r.amt))}</text>`}</g>`;
      });
      s += `<line x1="${W - pd}" x2="${W - pd}" y1="${ax - (narrow ? 120 : 150)}" y2="${ax + 6}" stroke="#F9751B" stroke-width="2.5"/><text x="${W - pd}" y="${ax - (narrow ? 126 : 156)}" fill="#F9751B" font-size="13" font-weight="700" text-anchor="middle">اليوم</text>`;
      if (!R.length)
        s += `<text x="${W / 2}" y="${ax - 50}" fill="${lab}" font-size="14" text-anchor="middle">أضف تواريخ الاستحقاق لتظهر صكوكك هنا</text>`;
      svg.innerHTML = s;
    };
    ladderObserver = new ResizeObserver(draw);
    ladderObserver.observe(svg);
    draw();
  };

  /* ── نافذة حوار: تحبس التركيز داخلها وتعيده إلى الزر بعد الإغلاق ── */
  let modalEl = null,
    lastFocus = null;
  M.modal = function (title, html) {
    M.closeModal(false);
    lastFocus = document.activeElement;
    modalEl = document.createElement('div');
    modalEl.className = 'ov';
    modalEl.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">${title}</h3>${html}</div>`;
    document.body.appendChild(modalEl);
    const f = modalEl.querySelector('input,textarea') || modalEl.querySelector('button');
    f && f.focus();
  };
  M.closeModal = function (restore = true) {
    if (!modalEl) return;
    modalEl.remove();
    modalEl = null;
    if (restore && lastFocus && lastFocus.isConnected) lastFocus.focus();
    lastFocus = null;
  };
  M.modalOpen = () => !!modalEl;

  /* ── تنبيه قصير أسفل الشاشة، مع زر «تراجع» اختياري ── */
  let toastTimer = null;
  M.say = function (msg, onUndo) {
    const t = $('.toast');
    if (!t) return;
    clearTimeout(toastTimer);
    t.innerHTML = msg
      ? `<span>${msg}</span>${onUndo ? '<button type="button" data-act="undo">تراجع</button>' : ''}`
      : '';
    M._undo = onUndo || null;
    if (msg)
      toastTimer = setTimeout(() => {
        t.innerHTML = '';
        M._undo = null;
      }, 7000);
  };

  M.refocus = function (sel) {
    if (!sel) return;
    const el = document.querySelector(sel);
    el && el.focus();
  };

  /* ── تسميات الأعمدة لبطاقات الجوال (الجداول ذات الصنف stack) ── */
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
      let i = 0,
        p = c;
      while ((p = p.previousElementSibling)) i += p.colSpan;
      const h = c.closest('table').rows[0].cells[i];
      c.dataset.l = h ? h.textContent : '';
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  /* ── أحداث مشتركة بين الصفحات ── */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) {
      if (modalEl && e.target === modalEl) M.closeModal();
      return;
    }
    const a = b.dataset.act;
    if (a === 'close') M.closeModal();
    else if (a === 'reset')
      M.modal(
        'البدء من جديد؟',
        '<p class="s" style="margin:0">تعود المحفظة والمفضلة إلى البيانات الوهمية الأولى.</p><div class="row"><button type="button" class="btn" data-act="doreset">ابدأ من جديد</button><button type="button" class="ghost" data-act="close">إلغاء</button></div>',
      );
    else if (a === 'doreset') {
      M.resetDemo();
      M.closeModal(false);
      M.page && M.page.render();
      M.say('عادت المحفظة إلى البيانات الوهمية الأولى.');
    } else if (a === 'undo') {
      const f = M._undo;
      M.say('');
      f && f();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!modalEl) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      M.closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const f = [...modalEl.querySelectorAll('button,input,textarea,select,[href]')].filter(
        (x) => !x.disabled,
      );
      if (!f.length) return;
      const first = f[0],
        last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* الجوال: القائمة الجانبية تصير شريطاً سفلياً، فننقل ملاحظة النسخة التجريبية ورابط الرأي إلى أعلى الصفحة
     وزر «ابدأ من جديد» إلى أسفلها. يُخفيها التنسيق على الحاسوب. */
  document.addEventListener('DOMContentLoaded', () => {
    const main = $('main.main');
    if (!main) return;
    const url = M.CONFIG.feedbackUrl;
    const note = document.createElement('div');
    note.className = 'mnote';
    note.innerHTML =
      '<span>نسخة تجريبية ببيانات ومنصات وهمية، تُحفظ في متصفحك فقط.</span>' +
      (url
        ? `<a class="fb" href="${esc(url)}" target="_blank" rel="noopener">شاركنا رأيك<span class="sr"> (يفتح في نافذة جديدة)</span></a>`
        : '');
    main.prepend(note);
    const foot = document.createElement('div');
    foot.className = 'mfoot';
    foot.innerHTML = '<button type="button" data-act="reset">ابدأ من جديد</button>';
    main.append(foot);
  });

  /* رابط الرأي: زر القائمة الجانبية، وروابط الصفحة الأولى، وتذكير واحد بعد تجربة ثلاث صفحات */
  document.addEventListener('DOMContentLoaded', () => {
    const url = M.CONFIG.feedbackUrl;
    if (!url) return;
    const link = (cls, text) =>
      `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${text}<span class="sr"> (يفتح في نافذة جديدة)</span></a>`;
    document.querySelectorAll('[data-feedback]').forEach((el) => {
      el.innerHTML = link('fb', 'شاركنا رأيك');
    });
    document.querySelectorAll('[data-feedback-cta]').forEach((el) => {
      if (el.innerHTML.trim()) return;
      el.hidden = false;
      el.innerHTML = link('lnk-ink', 'شاركنا رأيك في التجربة');
    });
    /* التذكير: يظهر مرة واحدة فقط، بعد أن يفتح الزائر ثلاث صفحات مختلفة */
    try {
      const page = document.body.dataset.page;
      const seen = new Set(JSON.parse(localStorage.getItem('muathal-pages') || '[]'));
      seen.add(page);
      localStorage.setItem('muathal-pages', JSON.stringify([...seen]));
      if (seen.size >= 3 && !localStorage.getItem('muathal-fb-asked') && page !== 'intro') {
        setTimeout(() => {
          const t = $('.toast');
          if (!t || t.innerHTML) return;
          localStorage.setItem('muathal-fb-asked', '1');
          t.innerHTML = `<span>جرّبت مؤثل؟ رأيك في ثلاث دقائق يساعدنا.</span>${link('', 'شاركنا رأيك')}`;
          setTimeout(() => {
            t.innerHTML = '';
          }, 12000);
        }, 4000);
      }
    } catch (e) {
      /* المتصفح يمنع التخزين: لا تذكير */
    }
  });
})((window.Muathal = window.Muathal || {}));
