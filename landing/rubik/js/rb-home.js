/* rb-home.js - một nghĩa cho ngôi nhà: về trang chủ web. Nút góc trên trái #rb-back hiện NHÀ khi bấm là rời trang, hiện ← khi còn cấp để lùi (bài học, màn con,
 * bàn phím đang mở). Bàn phím mở (tab Chơi, trong bài) có thêm nút nhà ở cột nút phải. Tiếng Anh về /en/. Rời trang: rb-resume.js đã ghi khối/lịch sử/bài ở pagehide. */
export const HOME_ICON = '<path d="M3 11l9-7.5 9 7.5M5 9.8V20h14V9.8"/><path d="M10 20v-5.5h4V20"/>';
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);

export function createHome() {
  const back = document.getElementById('rb-back'); if (!back) return;
  const arrow = back.innerHTML, house = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HOME_ICON + '</svg>';
  const extra = document.createElement('a'); extra.id = 'rb-home-kp'; extra.className = 'rb-kt home'; extra.innerHTML = house + '<small></small>';
  (document.getElementById('rb-top-tools') || document.body).appendChild(extra);
  let now = null;
  function atRoot() {
    const b = document.body, tab = b.dataset.tab;
    if (b.matches('.rb-lesson, .rb-crs, .rb-kp-on, .rb-bld, .rb-algd')) return false;
    if (tab === 'hoc') { const s = document.getElementById('rb-screen-hoc'); return !s.dataset.view || s.dataset.view === 'hub'; }
    if (tab === 'cai') return !document.querySelector('#rb-screen-cai .rbst-page.sub:not([hidden])');
    return true;
  }
  function update() {
    const url = lang() === 'en' ? '/en/' : '/', home = atRoot();
    [back, extra].forEach((a) => { if (a.getAttribute('href') !== url) a.setAttribute('href', url); });
    extra.lastChild.textContent = tr('Trang chủ', 'Home'); extra.setAttribute('aria-label', tr('Về trang chủ', 'Back to home'));
    if (now !== home) { now = home; back.innerHTML = home ? house : arrow; back.classList.toggle('rb-is-home', home); }
    const label = home ? tr('Về trang chủ', 'Back to home') : tr('Quay lại', 'Back');
    if (back.getAttribute('aria-label') !== label) back.setAttribute('aria-label', label);
  }
  const mo = new MutationObserver(update);
  mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-tab'] });
  mo.observe(document.getElementById('rb-screen-hoc'), { attributes: true, attributeFilter: ['data-view'] });
  mo.observe(document.getElementById('rb-screen-cai'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('rb:lang', update); update();
}
