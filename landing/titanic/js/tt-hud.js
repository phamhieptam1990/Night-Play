// Hệ "khe HUD": mọi phần tử nổi (nút thoát, tiêu đề, đồng hồ Đêm, phụ đề, nút hành động, cần ảo, thanh phim/lặn) đăng ký MỘT khe, vị trí do tt-hud.css quyết định.
// Khe: TL thoát/quay lại · TC tiêu đề ngữ cảnh (tự mờ ~4 s) · TR nút phụ (⋯ / nhãn nhiệm vụ lặn) · R2 dải mảnh thứ hai (đồng hồ Đêm / độ sâu) · BL cần ảo · BR MỘT nút hành động · BC phụ đề · BB, BB2 dải đáy của phim.
// Mỗi khe tối đa 1 phần tử hiện: trùng thì ưu tiên cao (prio lớn) hơn; phần tử thấp tạm ẩn (data-hud-yield). Ưu tiên: hành động > phụ đề > tiêu đề > đồng hồ.
// Chỗ trống của phụ đề (BC) được tính lại theo cần ảo/nút hành động/dải đáy thật đang hiện (đặt biến CSS --hs-* trên #tt-ui).
const reg = new Set(); let raf = 0, dimT = 0, wired = false;
const ui = () => document.getElementById('tt-ui');
const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };

function layout() {
  raf = 0; const root = ui(); if (!root) return;
  const by = {}; reg.forEach((e) => { if (!e.isConnected) { reg.delete(e); return; } e.removeAttribute('data-hud-yield'); if (shown(e)) (by[e.dataset.hudSlot] ||= []).push(e); });
  for (const list of Object.values(by)) {
    if (list.length < 2) continue; list.sort((a, b) => +b.dataset.hudPrio - +a.dataset.hudPrio); list.slice(1).forEach((e) => e.setAttribute('data-hud-yield', '1'));
  }
  const live = (k) => (by[k] || []).filter((e) => !e.hasAttribute('data-hud-yield')), st = root.style, vh = innerHeight, vw = innerWidth;
  const tc = live('TC')[0], top0 = parseFloat(getComputedStyle(live('TL')[0] || document.body).top) || 14;
  st.setProperty('--hs-r2', Math.max(top0 + 44, tc ? tc.getBoundingClientRect().bottom : 0) + 6 + 'px');       // dải thứ hai nằm ngay dưới tiêu đề (kể cả khi tiêu đề xuống 2 dòng)
  const r2 = live('R2')[0], tr = live('TR')[0];
  st.setProperty('--hs-r3', (r2 ? r2.getBoundingClientRect().bottom + 8 : parseFloat(st.getPropertyValue('--hs-r2'))) + 'px');   // hàng nhãn TR nằm dưới dải thứ hai
  if (tr) st.setProperty('--hs-trw', tr.getBoundingClientRect().width + 8 + 'px'); else st.removeProperty('--hs-trw');
  const mode = ['tt-walking', 'tt-film', 'tt-wreckmode'].some((c) => root.classList.contains(c));
  if (!mode) { ['--hs-bc', '--hs-bcl', '--hs-bcr'].forEach((p) => st.removeProperty(p)); return; }
  const rect = (e) => e.getBoundingClientRect(), bl = live('BL').map(rect), br = [...live('BR'), ...live('BR2'), ...live('BR3')].map(rect), bb = [...live('BB'), ...live('BB2')].map(rect), wide = vw >= 540;
  let low = Math.min(vh, ...bb.map((r) => r.top)), left = 12, right = 0;
  const brMin = Math.min(vw, ...br.map((r) => r.left)), blMax = Math.max(0, ...bl.map((r) => r.right)), inline = wide && !bb.length && brMin - Math.max(blMax, 12) - 28 >= 260;
  if (inline) { low = vh - 28; left = Math.max(12, blMax + 10); right = br.length ? vw - brMin : 0; }       // chỗ giữa cần ảo và nút hành động đủ rộng: phụ đề nằm cùng hàng
  else if (wide && !bb.length) { low = Math.min(low, ...bl.map((r) => r.top)); right = Math.max(0, ...br.map((r) => vw - r.left)); }       // ngang thấp: phụ đề nằm trái các nút bên phải, trên cần ảo (không bị nút nhỏ như đổi giờ đẩy lên chạm dải đầu)
  else if (mode && !wide && !bb.length && root.classList.contains('tt-walking')) low = Math.min(low, ...bl.map((r) => r.top), ...br.map((r) => r.top)); // đi bộ màn dọc: phụ đề rộng hết, sát trên cả cụm điều khiển
  else if (!bb.length || !wide) { low = Math.min(low, ...bl.map((r) => r.top), ...br.filter((r) => r.height < 100).map((r) => r.top)); right = Math.max(0, ...br.filter((r) => r.height >= 100).map((r) => vw - r.left)); }
  else right = Math.max(0, ...br.map((r) => vw - r.left));
  st.setProperty('--hs-bc', Math.max(8, vh - low + 8) + 'px'); st.setProperty('--hs-bcl', left + 'px');
  st.setProperty('--hs-bcr', right ? right + 8 + 'px' : 'var(--hs-r)');
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(layout); };
function wire() {
  if (wired) return; const root = ui(); if (!root) return; wired = true;
  new MutationObserver(schedule).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  const ro = window.ResizeObserver ? new ResizeObserver(schedule) : null; TTHud._ro = ro; reg.forEach((e) => ro?.observe(e));
  addEventListener('resize', schedule); addEventListener('orientationchange', schedule);
  addEventListener('pointerdown', (e) => { if (e.clientY < 72 && ui()?.classList.contains('tt-walking')) TTHud.wake(); }, true);   // chạm vùng đầu màn: hiện lại tiêu đề
}
export const TTHud = {
  slot(name, el, prio = 3) {
    el.dataset.hudSlot = name; el.dataset.hudPrio = String(prio); reg.add(el); wire(); TTHud._ro?.observe(el); schedule(); return el;
  },
  layout: schedule,
  // tiêu đề ngữ cảnh: hiện, rồi tự mờ sau ms (opacity tức thời khi Giảm chuyển động nhờ CSS); wake() hiện lại
  title(el) { TTHud._title = el; TTHud.wake(); },
  wake(ms = 4000) { const el = TTHud._title; if (!el) return; el.classList.remove('tt-hs-dim'); clearTimeout(dimT); dimT = setTimeout(() => el.classList.add('tt-hs-dim'), ms); },
  once(key) { try { if (sessionStorage.getItem('tt-hud-' + key)) return false; sessionStorage.setItem('tt-hud-' + key, '1'); } catch { /* riêng tư */ } return true; }
};
window.TTHud = TTHud;
