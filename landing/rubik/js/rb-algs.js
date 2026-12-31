/* rb-algs.js - màn "Công thức" (trong tab Học): ô tìm, mục "Ôn hôm nay", ★ yêu thích, nhóm gập (inset grouped) và dòng có hình ca 2D + tên + độ khó + kỷ lục.
 * API: mount(pane) (gọi từ rb-lessons.js khi dựng tab Học) -> { count(), dueCount(), refresh() }. Dữ liệu js/data/algs.json (chỉ đọc). Chọn dòng = rb-alg-detail.js.
 * Tìm: không dấu, bỏ khoảng trắng/gạch ("tperm" = "T-perm"); khớp tên, id, ký hiệu. Nhóm gập; đang tìm thì mở hết nhóm có kết quả. */
import './rb-srs.js';
import { chart } from './rb-alg-chart.js';
import { createDetail, lvText, recText } from './rb-alg-detail.js';
import { stats } from './rb-alg-drill.js';
import { tr, pick } from './rb-lesson-run.js';

const CHEV = '<svg class="rb-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z"/></svg>';
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '');
const NAMES = {
  trigger: ['Cụm động tác', 'Triggers'], f2l: ['F2L · Hai lớp đầu', 'F2L · First two layers'], oll: ['OLL · Định hướng lớp cuối', 'OLL · Orient last layer'],
  pll: ['PLL · Hoán vị lớp cuối', 'PLL · Permute last layer'], oll2: ['OLL 2 bước', '2-look OLL'], pll2: ['PLL 2 bước', '2-look PLL'], coll: ['COLL tiêu biểu', 'Selected COLL'],
  pattern: ['Mẫu đẹp', 'Pretty patterns'], blind: ['Bịt mắt', 'Blindfolded']
};
const GKEY = 'rb-alg-open';
const readOpen = () => { try { return JSON.parse(localStorage.getItem(GKEY)) || {}; } catch (e) { return {}; } };

export async function mount(pane) {
  let data;
  try { data = await (await fetch(new URL('data/algs.json', import.meta.url))).json(); } catch (e) { console.warn('Không tải được công thức', e); return null; }
  const RB = window.RB, byId = {}; data.algs.forEach((a) => { byId[a.id] = a; a._k = norm([a.id, a.name, a.vi, a.en, a.alg].join(' ')); });
  const open = readOpen(); let query = '', detail = null;
  const canRun = !!(RB.anim && RB.scene && RB.player && RB.tape && RB.input);
  if (canRun) detail = createDetail({ anim: RB.anim, player: RB.player, tape: RB.tape, input: RB.input, scene: RB.scene });
  pane.classList.add('rb-algs');
  pane.innerHTML = '<div class="rb-al-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>' +
    '<input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<button type="button" class="rb-al-clr" hidden><svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M7 7l10 10M17 7L7 17"/></svg></button></div><div class="rb-al-scroll"></div>';
  const input = pane.querySelector('input'), clr = pane.querySelector('.rb-al-clr'), box = pane.querySelector('.rb-al-scroll');
  const colors = () => (RB.themes && RB.themes.colors ? RB.themes.colors() : null);
  const dueList = () => (RB.srs ? RB.srs.due().filter((id) => byId[id]) : []);

  function row(a) {
    const d = document.createElement('div'); d.className = 'rb-al-row'; d.setAttribute('role', 'listitem'); const fv = RB.algFav.has(a.id);
    d.innerHTML = '<button type="button" class="rb-al-main" data-id="' + a.id + '"><span class="rb-al-ch">' + chart(a, { size: 52, colors: colors() }) + '</span><span class="rb-al-tx"><b>' +
      pick([a.vi, a.en]) +
      '</b><small>' + lvText(a) + ' · ' + recText(a) + '</small></span>' + CHEV + '</button><button type="button" class="rb-al-fav" data-fav="' + a.id + '" aria-pressed="' + fv +
      '" aria-label="' + tr('Yêu thích ', 'Favourite ') + a.name + '">' + STAR + '</button>';
    return d;
  }
  function section(title, ids, o = {}) {
    const s = document.createElement('section'), key = o.key, isOpen = o.always || query || open[key];
    const known = ids.filter((id) => { const t = stats.get(id); return t && t.best; }).length, pct = ids.length ? Math.round(100 * known / ids.length) : 0;
    const prev = ids.slice(0, 4).map((id) => '<span class="rb-al-mini">' + chart(byId[id], { size: 34, colors: colors() }) + '</span>').join('');
    s.className = 'rb-al-sec';
    s.innerHTML = '<h3><button type="button" class="rb-al-hd" aria-expanded="' + !!isOpen + '"><span class="rb-al-t1"><span>' + title + '</span><em>' + ids.length + '</em>' + CHEV +
      '</span><span class="rb-al-t2"><span class="rb-al-minis">' + prev + '</span><span class="rb-al-prog"><i style="width:' + pct + '%"></i></span><small>' + known + '/' + ids.length +
      '</small></span></button></h3>';
    const g = document.createElement('div'); g.className = 'rb-al-group'; g.setAttribute('role', 'list'); g.hidden = !isOpen; if (isOpen) ids.forEach((id) => g.appendChild(row(byId[id])));
    s.appendChild(g); s.querySelector('.rb-al-hd').addEventListener('click', () => { open[key] = !open[key]; try { localStorage.setItem(GKEY, JSON.stringify(open)); } catch (e) {
      /* bỏ qua */ } render(); });
    return s;
  }
  function dueCard(n) {
    const c = document.createElement('div'); c.className = 'rb-al-due';
    c.innerHTML = '<div class="rb-al-dn">' + n + '</div><div class="rb-al-dt"><b>' + tr('Ôn hôm nay', 'Review today') + '</b><small>' + tr(n + ' công thức đến hạn', n + ' algorithms due') +
      '</small></div><button type="button" class="rb-al-go">' + tr('Bắt đầu', 'Start') + '</button>';
    c.querySelector('button').addEventListener('click', () => { const id = dueList()[0]; if (id && detail) detail.open(byId[id], { onClose: render }); });
    return c;
  }
  function render() {
    const keep = box.scrollTop; box.innerHTML = ''; const q = norm(query), match = (a) => !q || a._k.indexOf(q) >= 0;
    const due = dueList().filter((id) => match(byId[id])), fav = RB.algFav.list().filter((id) => byId[id] && match(byId[id]));
    if (!q && due.length) box.appendChild(dueCard(due.length)); else if (due.length) box.appendChild(section(tr('Ôn hôm nay', 'Review today'), due, { always: true, key: 'due' }));
    if (fav.length) box.appendChild(section(tr('★ Yêu thích', '★ Favourites'), fav, { key: 'fav' }));
    let any = due.length + fav.length;
    data.groups.forEach((g) => { const ids = data.algs.filter((a) => a.group === g.id && match(a)).map((a) => a.id); if (ids.length) { any += ids.length;
      box.appendChild(section(pick(NAMES[g.id] || [g.vi, g.en]), ids, { key: g.id })); } });
    if (!any) { const p = document.createElement('p'); p.className = 'rb-al-none'; p.textContent = tr('Không tìm thấy công thức nào.', 'No algorithm found.'); box.appendChild(p); }
    box.scrollTop = keep; clr.hidden = !query; window.dispatchEvent(new CustomEvent('rb:algs-count'));
  }
  input.placeholder = tr('Tìm công thức', 'Search algorithms');
  input.setAttribute('aria-label', tr('Tìm công thức', 'Search algorithms'));
  input.addEventListener('input', () => { query = input.value; render(); });
  clr.addEventListener('click', () => { input.value = ''; query = ''; render(); input.focus(); });
  box.addEventListener('click', (e) => {
    const f = e.target.closest('[data-fav]'), m = e.target.closest('[data-id]');
    if (f) { RB.algFav.toggle(f.dataset.fav); render(); } else if (m && detail) detail.open(byId[m.dataset.id], { onClose: render });
  });
  addEventListener('rb:lang', () => { input.placeholder = tr('Tìm công thức', 'Search algorithms'); render(); });
  addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (k === 'hold' || k === '*') render(); });   // đổi Cách cầm khối: vẽ lại hình ca
  addEventListener('rb:srs', () => { if (!detail || !detail.isOpen()) render(); });
  render();
  const api = { count: () => data.algs.length, dueCount: () => dueList().length, refresh: render,
    open: (id) => detail && byId[id] && detail.open(byId[id], { onClose: render }), search(s) { input.value = s; query = s; render(); } };
  RB.algs = api; return api;
}
