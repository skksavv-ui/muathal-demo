/* مؤثل · صفحة «المنصات»: دليل الصكوك بقالب موحّد، مع المفضلة والفرز والإضافة إلى المحفظة. */
(function (M) {
  'use strict';
  const { PF, ST, OFFERS, state: S, save, nf, num, uid, sk, $ } = M;
  M.ensureStarted();

  function render() {
    let L = OFFERS.filter((o) => o.st === S.tab);
    if (S.pf === 'fav') L = L.filter((o) => S.favs.includes(o.id));
    else if (S.pf !== 'all') L = L.filter((o) => o.pf === S.pf);
    if (S.sort) {
      const [k, d] = S.sort;
      L = [...L].sort((a, b) => (a[k] - b[k]) * d);
    }
    const inPf = (id) => S.rows.some((r) => r.from === id),
      cnt = (k) => OFFERS.filter((o) => o.st === k).length;
    const sb = (k, t) => {
      const on = S.sort && S.sort[0] === k;
      return `<button type="button" class="chip" aria-pressed="${!!on}" data-act="sort" data-k="${k}">${t} ${on ? (S.sort[1] > 0 ? '▲' : '▼') : '↕'}<span class="sr">${on ? (S.sort[1] > 0 ? ' تصاعدي' : ' تنازلي') : ''}</span></button>`;
    };

    $('#band').innerHTML =
      `<h1>متاح الآن ${sk(cnt('open'))} في 3 منصات، والقادم ${sk(cnt('soon'))}</h1><p class="s" style="margin:6px 0 18px">دليل موحّد بقالب واحد لكل المنصات · المفضلة لك وحدك</p>
 <div class="row" style="padding-bottom:16px" role="group" aria-label="حالة الصك">${[
   ['open', 'المتاح'],
   ['soon', 'القادم'],
   ['closed', 'الأرشيف'],
 ]
   .map(
     ([k, t]) =>
       `<button type="button" class="chip" aria-pressed="${S.tab === k}" data-act="tab" data-k="${k}">${t} (${cnt(k)})</button>`,
   )
   .join('')}</div>`;

    $('#sheet').innerHTML =
      `<section class="sec"><div class="hd"><div class="row" role="group" aria-label="تصفية حسب المنصة">${[['all', 'الكل'], ['fav', '★ المفضلة (' + S.favs.length + ')'], ...Object.entries(PF)].map(([k, t]) => `<button type="button" class="chip" aria-pressed="${S.pf === k}" data-act="pf" data-k="${k}">${t}</button>`).join('')}</div>
 <div class="row" role="group" aria-label="الفرز"><span class="s">الفرز</span>${sb('ay', 'العائد')}${sb('m', 'المدة')}${sb('sz', 'حجم الإصدار')}</div></div>
 <div class="paper"><div class="scroll"><table><thead><tr><th scope="col"><span class="sr">المفضلة</span></th><th scope="col">الصك</th><th scope="col">المنصة</th><th scope="col">القطاع</th><th scope="col">التوزيع</th><th scope="col" class="n">العائد السنوي</th><th scope="col" class="n">عائد الاستثمار</th><th scope="col" class="n">المدة</th><th scope="col">الاستحقاق</th><th scope="col" class="n">حجم الإصدار</th><th scope="col">الحالة</th><th scope="col"><span class="sr">المحفظة</span></th></tr></thead><tbody>
 ${
   L.map((o) => {
     const f = S.favs.includes(o.id);
     return `<tr><td><button type="button" class="star" aria-pressed="${f}" data-act="fav" data-k="${o.id}" aria-label="المفضلة: ${o.n}">${f ? '★' : '☆'}</button></td><td><b>${o.n}</b></td><td>${PF[o.pf]}</td><td>${o.sec}</td><td>${o.dist}</td><td class="n">${nf.format(o.ay)}٪</td><td class="n">${nf.format(o.roi)}٪</td><td class="n">${M.mo(o.m)}</td><td class="n">${o.mat || '—'}</td><td class="n">${o.sz} مليون</td><td><span class="dot ${o.st}">${ST[o.st]}</span></td>
 <td>${inPf(o.id) ? '<span class="have">في محفظتي</span>' : `<button type="button" class="add" data-act="addoffer" data-k="${o.id}">أضف إلى محفظتي<span class="sr">: ${o.n}</span></button>`}</td></tr>`;
   }).join('') ||
   `<tr><td colspan="12" class="s" style="padding:24px 18px">${S.pf === 'fav' ? 'لا صكوك في مفضلتك هنا. اضغط ☆ بجانب أي صك لتضيفه.' : 'لا صكوك في هذا التبويب.'}</td></tr>`
 }
 </tbody></table></div></div>
 <p class="note">العائد السنوي بسيط، وعائد الاستثمار هو عائد الصك على كامل مدته. «مغلق» يعني انتهاء الاكتتاب لا حلول الاستحقاق. الاكتتاب يكون عبر موقع المنصة وتطبيقها، ومؤثل لا ينفّذ اكتتاباً. وجود رابط إلى صفحة الصك في منصته ينتظر رأي المستشار.</p></section>`;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act,
      k = b.dataset.k;
    if (a === 'tab') {
      S.tab = k;
      save();
      render();
      M.refocus(`[data-act="tab"][data-k="${k}"]`);
    } else if (a === 'pf') {
      S.pf = k;
      save();
      render();
      M.refocus(`[data-act="pf"][data-k="${k}"]`);
    } else if (a === 'sort') {
      S.sort = S.sort && S.sort[0] === k ? (S.sort[1] < 0 ? [k, 1] : null) : [k, -1];
      save();
      render();
      M.refocus(`[data-act="sort"][data-k="${k}"]`);
    } else if (a === 'fav') {
      S.favs = S.favs.includes(k) ? S.favs.filter((x) => x !== k) : [...S.favs, k];
      save();
      render();
      M.refocus(`[data-act="fav"][data-k="${k}"]`);
    } else if (a === 'addoffer') {
      const o = OFFERS.find((x) => x.id === k);
      if (!o) return;
      M.modal(
        'أضف إلى محفظتي',
        `<p class="s" style="margin:0">${o.n} · ${PF[o.pf]} · عائد الاستثمار ${nf.format(o.roi)}٪ على ${M.mo(o.m)}</p><label for="amt">المبلغ الذي استثمرته (ر.س)</label><input class="in" id="amt" inputmode="decimal" placeholder="مثلاً 1000" aria-describedby="amt-err"><p class="s" id="amt-err" style="margin:0;color:#B42318" role="alert"></p><div class="row"><button type="button" class="btn" data-act="confirmoffer" data-k="${o.id}">أضف إلى محفظتي</button><button type="button" class="ghost" data-act="close">إلغاء</button></div>`,
      );
    } else if (a === 'confirmoffer') {
      const o = OFFERS.find((x) => x.id === k),
        inp = $('#amt'),
        v = num(inp.value);
      if (!(v > 0)) {
        inp.setAttribute('aria-invalid', 'true');
        $('#amt-err').textContent = 'اكتب مبلغاً أكبر من صفر، بالأرقام العربية أو الإنجليزية.';
        inp.focus();
        return;
      }
      S.rows.push({
        id: uid(),
        n: o.n,
        pf: o.pf,
        sec: o.sec,
        amt: v,
        roi: o.roi,
        m: o.m,
        mat: o.mat || '',
        from: o.id,
      });
      save();
      M.closeModal(false);
      render();
      M.say(`أُضيف «${o.n}» إلى محفظتك. <a href="portfolio.html" style="color:#fff">افتح محفظتي</a>`);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'amt') {
      e.preventDefault();
      const b = document.querySelector('[data-act="confirmoffer"]');
      b && b.click();
    }
  });

  M.page = { render };
  render();
})(window.Muathal);
