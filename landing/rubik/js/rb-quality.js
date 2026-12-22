/* V20: tự hạ chất lượng đồ hoạ khi FPS thấp. Đo ~2s sau khi vào (khung hình liên tục), <45fps thì hạ một nấc: 0 Cao -> 1 Vừa (DPR<=1.5, tắt clearcoat) -> 2 Thấp (DPR 1, tắt bóng sàn).
 * Lối nâng lại: nút "Nâng lại" trên thông báo + Cài đặt > Hiệu năng (Tự động/Cao/Vừa/Thấp). Nấc tự động nhớ ở 'qAuto' để lần sau khỏi đo lại từ nấc cao.
 * Trình duyệt tự động (webdriver) không đo trừ khi có ?qtest=1 (để ảnh kiểm giữ nguyên nấc 0). API: RB.quality = { level(), pref(), setPref(v), measure(ms) -> Promise<fps>, fps() }. */
import { get, set } from './rb-set.js';
import { notice } from './rb-notice.js';

const LIMIT = 45, NAMES = ['cao', 'vừa', 'thấp'];
export function createQuality(scene) {
  let level = 0, live = 0;
  const pref = () => { const v = get('quality', 'auto'); return v === 'auto' ? 'auto' : Math.max(0, Math.min(2, +v || 0)); };
  function apply(q) { level = q; scene.setQuality(q); dispatchEvent(new CustomEvent('rb:quality', { detail: q })); }
  function measure(ms) {   // fps trung bình trong ms (giữ khung hình nóng để không bị trần 30fps khi đứng yên)
    return new Promise((res) => {
      let n = 0, t0 = 0; scene.hold(ms + 300);
      const f = (ts) => { if (!t0) t0 = ts; n++; if (ts - t0 >= ms) { live = Math.round((n - 1) * 1000 / (ts - t0)); res(live); } else requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }
  async function autoStep() {
    if (pref() !== 'auto' || document.hidden || document.body.dataset.tab !== 'choi') return;
    const fps = await measure(2000); if (pref() !== 'auto' || fps >= LIMIT || level >= 2) return;
    apply(level + 1); set('qAuto', level);
    notice({ id: 'rb-q-notice', text: 'Máy hơi chậm nên đã giảm chất lượng đồ hoạ (' + NAMES[level] + ') cho mượt.', action: 'Nâng lại', ms: 9000,
      onAction: () => { set('quality', 0); } });
    setTimeout(autoStep, 1500);
  }
  addEventListener('rb:set', (e) => {
    const k = e.detail && e.detail.key; if (k !== 'quality' && k !== '*') return;
    const p = pref(); apply(p === 'auto' ? +get('qAuto', 0) : p); if (p === 'auto') setTimeout(autoStep, 800);
  });
  apply(pref() === 'auto' ? Math.max(0, Math.min(2, +get('qAuto', 0) || 0)) : pref());
  const test = /[?&]qtest=1/.test(location.search);
  if (test || !navigator.webdriver) setTimeout(autoStep, 2500);
  const api = { level: () => level, pref, fps: () => live, measure, setPref(v) { set('quality', v); } };
  window.RB.quality = api; return api;
}
