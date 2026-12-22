import { first } from './tt-sentence.js';
// Thẻ tiêu đề điện ảnh dùng chung (Đêm định mệnh, phim hải trình, xác tàu...). Cách dùng:
//   import { showTitle, hideTitle } from './tt-cine-title.js';
//   await showTitle({ kicker: '14 THÁNG 4 NĂM 1912 · 23:39', title: 'Tảng băng!', sub: 'Biển phẳng lặng...', time: '23:39', mood: 'calm|tense|soft', cert: 'estimate|disputed|certain', dur: 4200 });
// kicker/title/sub: chuỗi, hoặc {vi, en}. time: chip giờ nhỏ (tuỳ chọn). cert: hiện chip độ chắc chắn nếu 'estimate'/'disputed' (hoặc luôn với showCertain:true).
// mood 'soft' = thẻ dịu (chữ nhẹ, mờ chậm, không letterbox) cho mốc tưởng niệm. Promise xong khi thẻ mờ hết hoặc bị bỏ qua (chạm vào thẻ / Esc / hideTitle()).
// Không chặn thao tác: chỉ chính thẻ nhận chạm. Giảm chuyển động: chỉ cross-fade. aria-live polite. Ngôn ngữ theo S.lang.
import { S } from './tt-state.js';

const CERT = { vi: { certain: 'Chắc chắn', estimate: 'Ước tính', disputed: 'Còn tranh cãi' }, en: { certain: 'Certain', estimate: 'Estimate', disputed: 'Disputed' } };
const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : o[S.lang] || o.vi || o.en || '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let host = null, cur = null;
function ensure() {
  if (host?.isConnected) return host;
  host = document.createElement('div'); host.className = 'tt-ct'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite');
  host.innerHTML = '<i class="tt-ct-bar tt-ct-t" aria-hidden="true"></i><i class="tt-ct-bar tt-ct-b" aria-hidden="true"></i><div class="tt-ct-card" hidden></div>';
  (document.getElementById('tt-ui') || document.body).append(host); return host;
}
export function hideTitle() { cur?.end(); }
export function showTitle(o = {}) {
  hideTitle(); const h = ensure(), card = h.querySelector('.tt-ct-card'), reduce = document.documentElement.dataset.ttMotion === 'reduce';
  const mood = o.mood || 'calm', soft = mood === 'soft', dur = o.dur || (soft ? 5200 : 4200), fade = reduce ? 400 : soft ? 900 : 650;
  const el = (cls, txt) => { const e = document.createElement('div'); e.className = cls; e.textContent = txt; return e; };
  card.replaceChildren(); card.hidden = false; card.className = 'tt-ct-card tt-ct-' + mood + (reduce ? ' tt-ct-r' : '');
  card.style.setProperty('--ct-fade', fade + 'ms');
  const meta = document.createElement('div'); meta.className = 'tt-ct-meta';
  if (o.time) meta.append(el('tt-ct-chip', o.time));
  if (o.cert && (o.showCertain || o.cert !== 'certain')) meta.append(el('tt-ct-chip tt-ct-cert', (CERT[S.lang] || CERT.vi)[o.cert] || ''));
  const k = tr(o.kicker), n = tr(o.title), s = first(tr(o.sub));
  if (k) card.append(el('tt-ct-k', k)); if (n) card.append(el('tt-ct-n', n)); card.append(el('tt-ct-l', '')); if (s) card.append(el('tt-ct-s', s)); if (meta.childNodes.length) card.append(meta);
  h.classList.toggle('tt-ct-lb', !soft); void card.offsetWidth; h.classList.add('tt-ct-on'); document.documentElement.classList.add('tt-ct-showing'); card.classList.add('tt-ct-in');
  let done, ended = false, timer; const p = new Promise((r) => { done = r; });
  const end = async () => {
    if (ended) return; ended = true; clearTimeout(timer); card.classList.remove('tt-ct-in'); card.classList.add('tt-ct-out'); h.classList.remove('tt-ct-on');
      document.documentElement.classList.remove('tt-ct-showing');
    await sleep(fade + 40); if (cur === self) { card.hidden = true; card.replaceChildren(); cur = null; } done();
  };
  const self = { end }; cur = self;
  card.onclick = end; timer = setTimeout(end, dur);
  const key = (e) => { if (e.key === 'Escape' && !card.hidden) { end(); removeEventListener('keydown', key, true); } }; addEventListener('keydown', key, true);
    p.then(() => removeEventListener('keydown', key, true));
  return p;
}
addEventListener('tt-cine-clear', hideTitle);                                   // đổi cảnh/thoát chế độ: bắn sự kiện này để tắt thẻ ngay
