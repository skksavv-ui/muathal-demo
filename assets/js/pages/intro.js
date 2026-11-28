/* مؤثل · الصفحة الأولى (المقدمة): نص الزر يتغير إن كانت التجربة قد بدأت. */
(function (M) {
  'use strict';
  const { state: S, save, SAMPLE } = M;

  function render() {
    const label = S.on ? 'العودة إلى محفظتي' : 'جرّب ببيانات وهمية';
    document.querySelectorAll('[data-act="start"]').forEach((b) => {
      b.textContent = label;
    });
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act="start"]');
    if (!b) return;
    if (!S.on) {
      S.on = true;
      S.rows = SAMPLE.map((r) => ({ ...r }));
      save();
    }
    location.href = 'portfolio.html';
  });

  M.page = { render };
  render();
})(window.Muathal);
