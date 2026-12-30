/* rb-hoc-hub.js - V18: màn đầu của tab Học = hub 4 thẻ lớn (Khoá học cơ bản, Thư viện công thức, Bịt mắt, Luyện tập & huy hiệu) + ô tìm chung (bài học, bài khoá, công thức theo tên/ký hiệu).
 * Thẻ "Tiếp tục" (rb-resume.js) chèn ngay trên hub. API: createHocHub(pane, deps) -> { render() }; deps = { lessons, course, tr, pick, done(), isOpen(i), goView(v), openLesson(i), openUnit(id) }. */
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
let algsP = null;
const loadAlgs = () => algsP || (algsP = fetch(new URL('data/algs.json', import.meta.url)).then((r) => r.json()).then((d) => d.algs.map((a) => ({ a, k: norm([a.id, a.name, a.vi, a.en,
  a.alg].join(' ')) }))).catch(() => []));

export function createHocHub(pane, d) {
  const RB = window.RB, P = () => RB.panel, ic = (n) => (P() ? P().icon(n) : '');
  pane.classList.add('rb-hh');
  pane.innerHTML = '<div class="rb-today-slot"></div><div class="rb-hh-q rb-al-search">' + SEARCH + '<input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<button type="button" class="rb-al-clr" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>' +
    '<div class="rb-hh-sz"></div><div class="rb-hh-cards"></div>' +
    '<div class="rb-hh-res" hidden role="list"></div><div class="rb-rs-slot"></div>';
  const input = pane.querySelector('input'), clr = pane.querySelector('.rb-al-clr'), cards = pane.querySelector('.rb-hh-cards'), res = pane.querySelector('.rb-hh-res'), szBox = pane.querySelector('.rb-hh-sz'),
    todayBox = pane.querySelector('.rb-today-slot');
  let q = '';
  function drawCards() {
    const A = RB.algs, nAlg = A ? A.count() : 174, bc = RB.badges ? RB.badges.count() + '/' + RB.badges.total() : '', n = RB.dim.get(), is3 = n === 3;
    const list = is3 ? [['course', 'list', d.tr('Khoá học 4 cấp', '4-level course'), d.done() + '/' + d.lessons.filter((l) => !l.opt).length
      + d.tr(' bài cơ bản đã xong', ' basic lessons done')],
      ['algs', 'play', d.tr('Thư viện công thức', 'Algorithm library'), nAlg + d.tr(' công thức', ' algorithms')],
      ['bld', 'cube', d.tr('Bịt mắt', 'Blindfold'), d.tr('Nhớ khối, giải khi không nhìn', 'Memorise, solve unseen')],
      ['hub', 'trophy', d.tr('Luyện tập & huy hiệu', 'Practice & badges'), bc]]
      : [['hub', 'trophy', d.tr('Luyện tập & huy hiệu', 'Practice & badges'), bc],
        ['dim3', 'list', d.tr('Khoá cơ bản, Công thức, Bịt mắt', 'Basic course, Algorithms, Blindfold'), d.tr('Chỉ có cho 3×3, chạm để chuyển sang 3×3', '3×3 only, tap to switch to 3×3')]];
    cards.classList.toggle('one', !is3);
    if (is3) szBox.innerHTML = ''; else d.sizes.list(szBox, n, { refresh: render });
    cards.innerHTML = list.map((c) => '<button type="button" class="rb-hh-card" data-go="' + c[0] + '"><span class="rb-hh-ci">' + ic(c[1]) + '</span><b>' + esc(c[2]) + '</b><small>' +
  esc(c[3]) + '</small></button>').join('');
  }
  async function drawRes() {
    const k = norm(q); clr.hidden = !q; cards.hidden = szBox.hidden = !!k;
    todayBox.hidden = !!k || RB.dim.get() !== 3; res.hidden = !k; if (!k) return;
    const hits = [];
    d.lessons.forEach((l, i) => { if (norm(l.id + ' ' + d.pick(l.name) + ' ' + d.pick(l.short)).indexOf(k) >= 0) hits.push(['lesson', i, (l.group ? d.tr('Ký hiệu', 'Notation') : d.tr('Bài ', 'Lesson ') + l.n) + ' · ' + d.pick(l.name),
  d.pick(l.short), 'list']); });
    d.course.levels().forEach((lv) => lv.units.forEach((u) => { if (norm(d.pick(u.name) + ' ' + d.pick(u.short)).indexOf(k) >= 0) hits.push(['unit', u.id, d.pick(u.name), d.pick(lv.name),
  'list']); }));
    if (d.sizes) d.sizes.units().forEach((u) => { if (norm(d.pick(u.name) + ' ' + d.pick(u.short) + ' ' + u.kw).indexOf(k) >= 0) hits.push(['size', u.id, d.pick(u.name), d.pick(d.sizes.name()), 'list']); });
    const algs = await loadAlgs(); if (norm(q) !== k) return;
    algs.filter((x) => x.k.indexOf(k) >= 0).slice(0, 30).forEach((x) => hits.push(['alg', x.a.id, d.pick([x.a.vi || x.a.name, x.a.en || x.a.name]), x.a.alg, 'play']));
    res.innerHTML = hits.length ? hits.map((h) => '<button type="button" role="listitem" class="rb-hh-row" data-k="' + h[0] + '" data-id="' + esc(h[1]) + '"><span class="rb-hh-ri">' + ic(h[4]) +
      '</span><span class="rb-hh-tx"><b>' + esc(h[2]) + '</b><small>' + esc(h[3]) + '</small></span><span class="rb-hh-rc">' + ic('chev') + '</span></button>').join('')
      : '<p class="rb-hh-none">' + esc(d.tr('Không tìm thấy. Thử tên bài hoặc ký hiệu như "R U R\'".', 'Nothing found. Try a lesson name or notation like "R U R\'".')) + '</p>';
  }
  input.addEventListener('input', () => { q = input.value; drawRes(); });
  clr.addEventListener('click', () => { input.value = ''; q = ''; drawRes(); input.focus(); });
  cards.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'dim3') RB.dim.set(3); else d.goView(b.dataset.go); });
  addEventListener('rb:dim', () => { if (!pane.hidden) render(); });
  res.addEventListener('click', (e) => {
    const b = e.target.closest('.rb-hh-row'); if (!b) return; const id = b.dataset.id;
    if (b.dataset.k === 'lesson') d.openLesson(+id); else if (b.dataset.k === 'unit') d.openUnit(id); else if (b.dataset.k === 'size') d.openSize(id); else d.goView('algs', id);
  });
  function render() { input.placeholder = d.tr('Tìm bài, công thức, ký hiệu', 'Search lessons, algorithms'); input.setAttribute('aria-label', input.placeholder); drawCards();
  drawRes(); }
  return { render, todayBox };
}
