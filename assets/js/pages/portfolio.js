/* مؤثل · صفحة «محفظتي»: جدول الصكوك، النتائج لكل صك، وقراءة المحفظة. */
(function (M) {
  'use strict';
  const {
    PF,
    PFC,
    SECS,
    state: S,
    save,
    money,
    nf,
    esc,
    pos,
    normDigits,
    normDate,
    days,
    sk,
    uid,
    cleanRow,
    $,
  } = M;
  M.ensureStarted();

  /* العائد السنوي البسيط (AR): عائد الاستثمار موزّعاً على سنة. صيغة مالية عامة، لا من معادلات مؤثل الخاصة. */
  const ar = (r) => {
    const m = pos(r.m);
    return m > 0 && r.roi !== '' ? nf.format(Math.round(((pos(r.roi) * 12) / m) * 100) / 100) + '٪' : '—';
  };

  function render() {
    const R = S.rows;
    const tot = R.reduce((a, r) => a + pos(r.amt), 0),
      exp = R.reduce((a, r) => a + (pos(r.amt) * pos(r.roi)) / 100, 0);
    const ds = R.map((r) => days(r.mat)).filter((d) => d !== null && d >= 0),
      near = ds.length ? Math.min(...ds) : null;
    const title = R.length
      ? `${money(tot)} في ${sk(R.length, true)}، ${near === null ? 'ولا استحقاق قادم بعد' : 'وأقرب استحقاق بعد ' + near + ' يوماً'}`
      : 'محفظتك فارغة. أضف أول صك لتبدأ';
    const pfOpts = (v) =>
      Object.entries(PF)
        .map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`)
        .join('');
    const lbl = (r, t) => `${t}${r.n ? ' · ' + esc(r.n) : ''}`;

    $('#band').innerHTML =
      `<h1>${title}</h1><p class="s" style="margin:6px 0 0">العائد المتوقع عند الاستحقاق ${money(exp)} · الدائرة بحجم المبلغ</p><div class="fig"><svg id="lad"></svg></div>`;

    $('#sheet').innerHTML =
      `<section class="sec" aria-labelledby="h-mine"><div class="hd"><h2 id="h-mine">صكوكي</h2><button type="button" class="ghost" data-act="paste">لصق من Excel</button></div>
 <div class="paper"><div class="scroll"><table class="stack"><thead><tr><th scope="col">الصك</th><th scope="col">المنصة</th><th scope="col">القطاع</th><th scope="col">المبلغ (ر.س)</th><th scope="col">عائد الاستثمار ٪</th><th scope="col">المدة (شهر)</th><th scope="col">الاستحقاق</th><th scope="col" class="n calc">العائد السنوي</th><th scope="col" class="n calc">العائد المتوقع</th><th scope="col" class="n calc">المتبقي</th><th scope="col" class="calc">مؤشرات مؤثل</th><th scope="col"><span class="sr">حذف</span></th></tr></thead><tbody>
 ${R.map((r, i) => {
   const d = days(r.mat);
   return `<tr><td><input class="in w" data-i="${i}" data-k="n" value="${esc(r.n)}" placeholder="اسم الصك" maxlength="120" aria-label="اسم الصك">${r.from ? '<div class="src">مضاف من المنصات</div>' : ''}</td>
 <td><select class="in m" data-i="${i}" data-k="pf" aria-label="${lbl(r, 'المنصة')}">${pfOpts(r.pf)}</select></td>
 <td><input class="in m" list="secs" data-i="${i}" data-k="sec" value="${esc(r.sec)}" placeholder="القطاع" maxlength="60" aria-label="${lbl(r, 'القطاع')}"></td>
 <td><input class="in m" inputmode="decimal" data-i="${i}" data-k="amt" value="${esc(r.amt)}" aria-label="${lbl(r, 'المبلغ بالريال')}"></td>
 <td><input class="in m" inputmode="decimal" data-i="${i}" data-k="roi" value="${esc(r.roi)}" aria-label="${lbl(r, 'عائد الاستثمار بالنسبة المئوية')}"></td>
 <td><input class="in m" inputmode="numeric" data-i="${i}" data-k="m" value="${esc(r.m)}" aria-label="${lbl(r, 'المدة بالشهور')}"></td>
 <td><input class="in d" type="date" data-i="${i}" data-k="mat" value="${esc(r.mat)}" aria-label="${lbl(r, 'تاريخ الاستحقاق')}"></td>
 <td class="n calc">${ar(r)}</td><td class="n calc">${money((pos(r.amt) * pos(r.roi)) / 100)}</td><td class="n calc">${d === null ? '—' : d < 0 ? 'حلّ' : d + ' يوماً'}</td><td class="calc pend">تحسبها طبقة المعادلات</td>
 <td><button type="button" class="x" data-act="del" data-i="${i}" aria-label="حذف ${esc(r.n) || 'الصك'}">✕</button></td></tr>`;
 }).join('')}
 </tbody></table><datalist id="secs">${SECS.map((x) => `<option value="${x}">`).join('')}</datalist></div>
 <div class="adds"><button type="button" data-act="add">+ إضافة صك يدوياً</button><a class="adds-link" href="available.html">+ إضافة من المنصات</a></div></div>
 <p class="s" style="margin:0">الأعمدة الرمادية محسوبة من بياناتك وتتحدث فور التعديل. الصك المضاف من المنصات يأتي مملوءاً، وتُدخل المبلغ فقط.</p></section>

 <section class="sec" aria-labelledby="h-read"><div class="hd"><h2 id="h-read">قراءة المحفظة</h2><span class="s">أرقام وصفية من بياناتك، وليست توصية أو استشارة</span></div>
 <div class="two"><div><div class="kv"><span>مجموع المبالغ</span><b>${money(tot)}</b></div><div class="kv"><span>مجموع العوائد المتوقعة</span><b>${money(exp)}</b></div><div class="kv"><span>نسبة العوائد إلى المبالغ</span><b>${tot ? nf.format((exp / tot) * 100) + '٪' : '—'}</b></div><div class="kv"><span>المؤشرات المركّبة والفئة الاستثمارية</span><span class="pend">بعد ربط طبقة المعادلات</span></div></div>
 <div class="sec" style="gap:14px"><h3>توزيع المبالغ على المنصات</h3>
 <div class="split" aria-hidden="true">${Object.keys(PF)
   .map((k) => {
     const a = R.filter((r) => r.pf === k).reduce((s, r) => s + pos(r.amt), 0);
     return tot && a ? `<i style="width:${(a / tot) * 100}%;background:${PFC[k]}"></i>` : '';
   })
   .join('')}</div>
 <div class="legend">${Object.entries(PF)
   .map(([k, t]) => {
     const a = R.filter((r) => r.pf === k).reduce((s, r) => s + pos(r.amt), 0);
     return `<div class="kv"><span><i class="sw" style="background:${PFC[k]}"></i>${t}</span><b>${tot ? nf.format((a / tot) * 100) : 0}٪ · ${money(a)}</b></div>`;
   })
   .join('')}</div></div></div></section>`;

    M.ladder($('#lad'), R);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'del') {
      const i = +b.dataset.i,
        r = S.rows[i];
      if (!r) return;
      S.rows.splice(i, 1);
      save();
      render();
      M.say(`حُذف «${esc(r.n) || 'صك بلا اسم'}».`, () => {
        S.rows.splice(Math.min(i, S.rows.length), 0, r);
        save();
        render();
        M.say('أُعيد الصك.');
      });
      M.refocus('[data-act="add"]');
    } else if (a === 'add') {
      S.rows.push({ id: uid(), n: '', pf: 'a', sec: '', amt: '', roi: '', m: '', mat: '', from: null });
      save();
      render();
      const ins = document.querySelectorAll('input[data-k="n"]');
      ins.length && ins[ins.length - 1].focus();
    } else if (a === 'paste')
      M.modal(
        'لصق من Excel',
        '<p class="s" style="margin:0">انسخ الصفوف من Excel أو Google Sheet بهذا الترتيب: الصك، المنصة (أ أو ب أو ج)، المبلغ، عائد الاستثمار ٪، المدة بالشهور، تاريخ الاستحقاق بالميلادي (2027-12-31 أو 31/12/2027).</p><label class="sr" for="pt">الصفوف المنسوخة</label><textarea class="in" id="pt" placeholder="صكوك مثال	أ	1000	12.5	12	31/12/2027"></textarea><div class="row"><button type="button" class="btn" data-act="dopaste">أضف الصفوف</button><button type="button" class="ghost" data-act="close">إلغاء</button></div><p class="s" id="pmsg" style="margin:0" role="alert"></p>',
      );
    else if (a === 'dopaste') {
      const map = { أ: 'a', ب: 'b', ج: 'c', a: 'a', b: 'b', c: 'c' };
      let c = 0,
        bad = 0;
      $('#pt')
        .value.split(/\r?\n/)
        .forEach((l) => {
          const p = l.split('\t');
          if (p.length < 3 || !p[0].trim()) return;
          const pk = (p[1] || '').replace(/منصة|[()\s]/g, ''),
            mat = normDate(p[5] || '');
          if ((p[5] || '').trim() && !mat) bad++;
          S.rows.push(
            cleanRow({
              n: p[0].trim(),
              pf: map[pk] || 'a',
              sec: '',
              amt: p[2],
              roi: p[3],
              m: p[4],
              mat,
              from: null,
            }),
          );
          c++;
        });
      if (c) {
        save();
        M.closeModal(false);
        render();
        M.say(`أُضيف ${sk(c)}.${bad ? ` لم يُفهم تاريخ ${sk(bad)}، فاكتبه في الجدول.` : ''}`);
      } else
        $('#pmsg').textContent = 'لم تُضف صفوف: الأعمدة غير مفصولة. انسخ الصفوف من الجدول مباشرة ثم الصقها.';
    }
  });

  /* تعديل خانة: نحفظ، ثم نعيد الرسم ونُرجع المؤشر إلى الخانة التي انتقل إليها المستخدم */
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.i === undefined || !t.dataset.k) return;
    const r = S.rows[+t.dataset.i];
    if (!r) return;
    const k = t.dataset.k;
    if (['amt', 'roi', 'm'].includes(k)) {
      const raw = normDigits(t.value).trim();
      r[k] = raw === '' ? '' : k === 'm' ? Math.round(pos(raw)) : pos(raw);
    } else if (k === 'mat') r[k] = normDate(t.value);
    else if (k === 'pf') r[k] = PF[t.value] ? t.value : 'a';
    else r[k] = String(t.value).slice(0, k === 'n' ? 120 : 60);
    save();
    setTimeout(() => {
      const ae = document.activeElement,
        ds = (ae && ae.dataset) || {};
      const sel =
        ds.k && ds.i !== undefined
          ? `[data-i="${ds.i}"][data-k="${ds.k}"]`
          : ds.act
            ? `[data-act="${ds.act}"]${ds.i !== undefined ? `[data-i="${ds.i}"]` : ''}`
            : null;
      render();
      M.refocus(sel);
    }, 0);
  });

  M.page = { render };
  render();
})(window.Muathal);
