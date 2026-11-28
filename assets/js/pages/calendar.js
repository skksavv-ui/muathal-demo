/* مؤثل · صفحة «الاستحقاقات»: سُلَّم الاستحقاقات وتقويم مرتب بالسنة. */
(function (M) {
  'use strict';
  const { PF, state: S, money, esc, pos, parse, days, yrs, $ } = M;
  M.ensureStarted();

  function render() {
    const R = S.rows.filter((r) => parse(r.mat)).sort((a, b) => a.mat.localeCompare(b.mat));
    const by = {};
    R.forEach((r) => {
      const y = r.mat.slice(0, 4);
      (by[y] = by[y] || []).push(r);
    });
    const backOf = (r) => pos(r.amt) * (1 + pos(r.roi) / 100),
      back = R.reduce((a, r) => a + backOf(r), 0);

    $('#band').innerHTML =
      `<h1>${R.length ? `يعود إليك ${money(back)} على ${yrs(Object.keys(by).length)}` : 'لا استحقاقات بعد'}</h1><p class="s" style="margin:6px 0 0">المبلغ مع عائده المتوقع، حسب تاريخ الاستحقاق</p><div class="fig"><svg id="lad"></svg></div>`;

    $('#sheet').innerHTML = `<section class="sec"><h2>تقويم الاستحقاقات</h2><div>
 ${
   Object.entries(by)
     .map(
       ([
         y,
         L,
       ]) => `<div class="yr"><div><div class="big">${y}</div><div class="tot">${money(L.reduce((a, r) => a + backOf(r), 0))}</div></div><div>
 ${L.map((r) => {
   const d = days(r.mat);
   return `<div class="item"><span class="n" style="text-align:start"><b>${r.mat.slice(5).replace('-', '/')}</b></span><span>${esc(r.n)}<br><span class="s">${PF[r.pf] || ''} · ${d < 0 ? 'حلّ الاستحقاق' : 'بعد ' + d + ' يوماً'}</span></span><span class="n">${money(pos(r.amt))} <span class="s">+ ${money((pos(r.amt) * pos(r.roi)) / 100)}</span></span></div>`;
 }).join('')}</div></div>`,
     )
     .join('') || '<p class="note">أضف تواريخ الاستحقاق في <a href="portfolio.html">محفظتي</a> لتظهر هنا.</p>'
 }
 </div><p class="s" style="margin:0">بعد حلول الاستحقاق سيظهر لاحقاً زرا «تأكيد الاستلام» و«لم أستلم».</p></section>`;

    M.ladder($('#lad'), R);
  }

  M.page = { render };
  render();
})(window.Muathal);
