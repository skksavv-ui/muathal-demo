/* مؤثل · صفحة «تحليل محفظتي»: حقائق وصفية من بيانات المستثمر، بلا تقييم ولا معادلات مؤثل. */
(function (M) {
  'use strict';
  const { PF, SECC, state: S, money, nf, esc, pos, parse, days, today, minusMonths, pad2, sk, secOf, $ } = M;
  M.ensureStarted();

  function render() {
    const R = S.rows.map((r) => {
      const t = parse(r.mat),
        d = days(r.mat),
        a = pos(r.amt),
        m = Math.round(pos(r.m));
      let el = null,
        st = null;
      if (t && m > 0) {
        st = minusMonths(t, m);
        el = Math.min(100, Math.max(0, ((today() - st) / (t - st)) * 100));
      }
      return { ...r, t, d, a, back: a * (1 + pos(r.roi) / 100), el, st, sc: secOf(r) };
    });
    const tot = R.reduce((s, r) => s + r.a, 0),
      pct = (v) => (tot ? nf.format((v / tot) * 100) + '٪' : '—');

    /* السيولة القادمة على أربع فترات */
    const B = [
      ['خلال 3 أشهر', 0, 91],
      ['من 3 إلى 6 أشهر', 92, 182],
      ['من 6 أشهر إلى سنة', 183, 365],
      ['بعد أكثر من سنة', 366, 1e9],
    ];
    const bk = B.map(([l, lo, hi]) => {
      const L = R.filter((r) => r.d !== null && r.d >= lo && r.d <= hi);
      return { l, n: L.length, v: L.reduce((s, r) => s + r.back, 0) };
    });
    const mx = Math.max(1, ...bk.map((b) => b.v)),
      six = bk[0].v + bk[1].v;

    /* التوزيع حسب القطاع */
    const secs = {};
    R.forEach((r) => {
      secs[r.sc] = (secs[r.sc] || 0) + r.a;
    });
    const SL = Object.entries(secs).sort((a, b) => b[1] - a[1]);

    /* حقائق المحفظة */
    const big = R.filter((r) => tot && r.a / tot > 0.3);
    const fut = R.filter((r) => r.d !== null && r.d >= 0),
      fa = fut.reduce((s, r) => s + r.a, 0),
      wd = fa ? fut.reduce((s, r) => s + r.a * r.d, 0) / fa : null;
    const byA = [...R].filter((r) => r.a > 0).sort((a, b) => b.a - a.a),
      byD = [...fut].sort((a, b) => a.d - b.d);
    const ym = (d) => (d ? d.getFullYear() + '/' + pad2(d.getMonth() + 1) : '—');

    $('#band').innerHTML =
      `<h1>${R.length ? (six ? `يعود إليك ${money(six)} خلال الأشهر الستة القادمة` : 'لا استحقاقات خلال الأشهر الستة القادمة') : 'أضف صكوكك في «محفظتي» ليظهر التحليل'}</h1><p class="s" style="margin:6px 0 24px">حقائق محسوبة من بياناتك، بلا تقييم ولا توصية</p>`;

    $('#sheet').innerHTML =
      `<section class="sec" aria-labelledby="h-liq"><div class="hd"><h2 id="h-liq">السيولة القادمة</h2><span class="s">المبلغ مع عائده المتوقع، حسب موعد الاستحقاق</span></div>
 <div>${bk.map((b) => `<div class="lq"><span>${b.l}<br><small class="s">${sk(b.n)}</small></span><span class="bar" aria-hidden="true"><i style="width:${((b.v / mx) * 100).toFixed(1)}%"></i></span><b>${money(b.v)}</b></div>`).join('')}</div></section>

 <section class="sec"><div class="two"><div class="sec" style="gap:14px"><h2>التوزيع حسب القطاع</h2>
 <div class="split" aria-hidden="true">${SL.map(([k, v], i) => (tot && v ? `<i style="width:${(v / tot) * 100}%;background:${SECC[i % SECC.length]}"></i>` : '')).join('')}</div>
 <div class="legend">${SL.map(([k, v], i) => `<div class="kv"><span><i class="sw" style="background:${SECC[i % SECC.length]}"></i>${esc(k)}</span><b>${pct(v)} · ${money(v)}</b></div>`).join('')}</div></div>
 <div class="sec" style="gap:6px"><h2 style="margin-bottom:8px">حقائق المحفظة</h2>
 <div class="kv"><span>متوسط المدة المتبقية حتى الاستحقاق (مرجّح بالمبلغ)</span><b>${wd === null ? '—' : nf.format(Math.round((wd / 30.44) * 10) / 10) + ' شهراً'}</b></div>
 <div class="kv"><span>أكبر صك</span><b>${byA[0] ? esc(byA[0].n) + ' · ' + money(byA[0].a) : '—'}</b></div>
 <div class="kv"><span>أصغر صك</span><b>${byA.length > 1 ? esc(byA[byA.length - 1].n) + ' · ' + money(byA[byA.length - 1].a) : '—'}</b></div>
 <div class="kv"><span>أقرب استحقاق</span><b>${byD[0] ? byD[0].mat + ' · بعد ' + byD[0].d + ' يوماً' : '—'}</b></div>
 <div class="kv"><span>أبعد استحقاق</span><b>${byD.length > 1 ? byD[byD.length - 1].mat : '—'}</b></div>
 <div class="kv"><span>صكوك يزيد وزنها على 30٪ من المحفظة</span><b>${big.length ? big.map((r) => esc(r.n) + ' (' + pct(r.a) + ')').join('، ') : 'لا يوجد'}</b></div></div></div></section>

 <section class="sec" aria-labelledby="h-each"><h2 id="h-each">كل صك</h2><div class="paper"><div class="scroll"><table><thead><tr><th scope="col">الصك</th><th scope="col" class="n">وزنه من المحفظة</th><th scope="col">ما مضى من مدته</th><th scope="col" class="n">الاكتتاب (تقريبي)</th><th scope="col" class="n">الاستحقاق</th></tr></thead><tbody>
 ${R.map((r) => `<tr><td><b>${esc(r.n) || '—'}</b><div class="s">${PF[r.pf] || ''} · ${esc(r.sc)}</div></td><td class="n">${pct(r.a)}</td><td>${r.el === null ? '<span class="pend">أدخل المدة والاستحقاق</span>' : r.st > today() ? '<span class="pend">لم تبدأ مدته بعد</span>' : `<div class="prog"><span aria-hidden="true"><i style="width:${r.el.toFixed(1)}%"></i></span><b class="n" style="font-size:13px">${Math.round(r.el)}٪</b></div>`}</td><td class="n">${ym(r.st)}</td><td class="n">${r.mat || '—'}</td></tr>`).join('')}
 </tbody></table></div></div>
 <p class="note">تاريخ الاكتتاب تقريبي: الاستحقاق ناقص المدة. القطاع يأتي من بيانات المنصة للصكوك المضافة منها، ويمكنك كتابته بنفسك في «محفظتي».</p></section>`;
  }

  M.page = { render };
  render();
})(window.Muathal);
