/* مؤثل · صفحة «التحليل الموسع»: معاينة لما سيقدمه مؤثل، على محفظة مثال بأرقام ثابتة.
   لا ترتيب ولا فرز حسب المؤشرات، حتى لا يُفهم العرض تفضيلاً أو توصية. */
(function (M) {
  'use strict';
  const { PF, EXT, money, nf, $ } = M;

  function render() {
    const R = EXT.rows;
    const tot = R.reduce((s, r) => s + r.amt, 0);
    const P = EXT.portfolio;
    const label = (x) =>
      x.name ? `${x.name} <span class="code">${x.code}</span>` : `<span class="code">${x.code}</span>`;
    const val = (v, unit) => (v === null || v === undefined ? '—' : nf.format(v) + (unit || ''));

    $('#band').innerHTML = `<h1>ماذا سيقدّم مؤثل: قراءة أعمق لكل صك</h1>
      <p class="s" style="margin:6px 0 22px">معاينة على محفظة مثال ثابتة من ${R.length} صكوك وهمية بقيمة ${money(tot)}. الأرقام لا تتغير بتعديل محفظتك، وتُحسب لمحفظتك نفسها في النسخة الكاملة.</p>`;

    $('#sheet').innerHTML = `<section class="sec" aria-labelledby="h-way">
      <div class="xway">
        <div><div class="s">${label(P)}</div><div class="xbig">${val(P.value, P.unit)}</div></div>
        <p class="note" style="margin:0">${P.desc}</p>
      </div></section>

      <section class="sec" aria-labelledby="h-x"><div class="hd"><h2 id="h-x">المؤشرات لكل صك</h2><span class="s">مرتبة بتاريخ الاستحقاق</span></div>
      <div class="paper"><div class="scroll"><table class="stack stack-all"><thead><tr>
        <th scope="col">الصك</th><th scope="col">المنصة</th><th scope="col" class="n">المبلغ</th><th scope="col" class="n">عائد الاستثمار</th><th scope="col" class="n">المدة</th><th scope="col" class="n">الاستحقاق</th>
        ${EXT.metrics.map((x) => `<th scope="col" class="n calc">${x.code}</th>`).join('')}
      </tr></thead><tbody>
      ${R.map(
        (
          r,
        ) => `<tr><td><b>${r.n}</b></td><td>${PF[r.pf] || ''}</td><td class="n">${money(r.amt)}</td><td class="n">${nf.format(r.roi)}٪</td><td class="n">${M.mo(r.m)}</td><td class="n">${r.mat}</td>
        ${EXT.metrics.map((x) => `<td class="n calc">${val(r[x.key], x.unit)}</td>`).join('')}</tr>`,
      ).join('')}
      </tbody></table></div></div>
      <p class="note">أرقام وصفية لمحفظة مثال وهمية، وليست توصية أو تقييماً لأي صك أو منصة.</p></section>

      <section class="sec" aria-labelledby="h-g"><h2 id="h-g">ماذا يصف كل مؤشر</h2>
      <div class="xgrid">
        ${[...EXT.metrics, P].map((x) => `<div class="xcard"><div class="xcode">${x.code}</div><h3>${x.name || '&nbsp;'}</h3><p>${x.desc || '<span class="pend">الوصف قيد الإعداد</span>'}</p></div>`).join('')}
      </div></section>

      <section class="sec xask" aria-labelledby="h-ask"><h2 id="h-ask">هل تفيدك هذه القراءة؟</h2>
      <p class="note" style="margin:0">رأيك يحدد ما نبنيه أولاً في النسخة الكاملة.</p><div data-feedback-cta hidden></div></section>`;

    /* رابط الرأي يُضاف من ui.js عند تحميل الصفحة؛ نعيد تفعيله بعد الرسم */
    if (M.CONFIG.feedbackUrl) {
      document.querySelectorAll('[data-feedback-cta]').forEach((el) => {
        el.hidden = false;
        el.innerHTML = `<a class="btn" style="text-decoration:none;display:inline-flex;align-items:center" href="${M.esc(M.CONFIG.feedbackUrl)}" target="_blank" rel="noopener">شاركنا رأيك<span class="sr"> (يفتح في نافذة جديدة)</span></a>`;
      });
    }
  }

  M.page = { render };
  render();
})(window.Muathal);
