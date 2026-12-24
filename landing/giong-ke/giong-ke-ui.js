// Mục "Giọng kể" dùng chung: hai lựa chọn + nút nghe thử. Trang chủ nhà tự bọc trong nhóm/thẻ cài đặt của mình; CSS (giong-ke.css) tự nạp, lấy màu từ biến của trang.
// hopGiong({ lang, nghe(giong, onHet) → 'phat'|'thieu'|'huy', dung(), tat }): nghe/dung do trang phát (mỗi trang một đường tiếng); tat = đang tắt âm thanh.
import { GIONG, dangChon, chon, onDoi } from './giong-ke.js';

const CHU = {
  vi: { title: 'Giọng kể', note: 'Chọn một lần, dùng cho mọi trang khám phá. Đổi khi đang kể thì đọc lại đoạn đó bằng giọng mới.', nghe: 'Nghe thử', dung: 'Dừng nghe thử',
    thieu: 'Chưa nghe được giọng này, thử lại sau.', ke: ['Kể chuyện', 'Chậm rãi, liền mạch như phim tài liệu'], nhe: ['Trò chuyện', 'Nhẹ nhàng, tự nhiên như đang nói chuyện'] },
  en: { title: 'Narrator voice', note: 'Choose once for every explorer page. Switching mid-story restarts that passage in the new voice.', nghe: 'Preview', dung: 'Stop preview',
    thieu: 'This voice is not available yet, please try later.', ke: ['Storyteller', 'Measured and flowing, documentary style'], nhe: ['Conversational', 'Light and natural, like a chat'] },
};
export const chuGiong = (lang) => CHU[lang] || CHU.vi;

let dang = null, thieu = null, lan = 0;
const ICON = { phat: '<path d="M8 5.5v13l10.5-6.5z"/>', dung: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>', chon: '<path d="m5 12.500 4.500 4.500L19 7.500"/>' };
const svg = (n) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="${n === 'chon' ? 'none' : 'currentColor'}" stroke="currentColor" `
  + `stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;
const el = (tag, cls, attr = {}) => { const e = document.createElement(tag); e.className = cls; for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); return e; };

function capNhat() {
  document.querySelectorAll('.gk-row').forEach((row) => {
    const g = row.dataset.giong, t = chuGiong(row.dataset.lang), b = row.querySelector('.gk-nghe'), on = dang === g;
    row.querySelector('.gk-chon').setAttribute('aria-pressed', String(dangChon() === g));
    row.querySelector('.gk-sub').textContent = thieu === g ? t.thieu : t[g][1];
    b.setAttribute('aria-label', (on ? t.dung : t.nghe) + ': ' + t[g][0]);
    if (b.dataset.on !== String(on)) { b.dataset.on = String(on); b.innerHTML = svg(on ? 'dung' : 'phat'); }
  });
}
onDoi(capNhat);

function napCss() {
  if (document.querySelector('link[data-gk]')) return;
  const l = el('link', '', { rel: 'stylesheet', href: new URL('giong-ke.css', import.meta.url).href, 'data-gk': '' }); document.head.append(l);
}

export function hopGiong({ lang, nghe, dung, tat = false }) {
  napCss(); thieu = null;
  const t = chuGiong(lang), list = el('div', 'gk-list', { role: 'group', 'aria-label': t.title });
  for (const g of GIONG) {
    const row = el('div', 'gk-row'); row.dataset.giong = g; row.dataset.lang = lang;
    const c = el('button', 'gk-chon', { type: 'button' }), tick = el('span', 'gk-tick'), txt = el('span', 'gk-txt'), name = el('span', 'gk-name');
    tick.innerHTML = svg('chon'); name.textContent = t[g][0]; txt.append(name, el('small', 'gk-sub', { 'aria-live': 'polite' })); c.append(tick, txt);
    c.addEventListener('click', () => { if (dang) { dang = null; lan++; dung(); } chon(g); capNhat(); });
    const b = el('button', 'gk-nghe', { type: 'button' }); b.disabled = tat;
    b.addEventListener('click', async () => {
      const me = ++lan;
      if (dang === g) { dang = null; dung(); capNhat(); return; }
      dang = g; thieu = null; capNhat();
      const het = () => { if (me === lan) { dang = null; capNhat(); } };
      const kq = await nghe(g, het);
      if (me === lan && kq !== 'phat') { dang = null; if (kq === 'thieu') thieu = g; capNhat(); }
    });
    row.append(c, b); list.append(row);
  }
  queueMicrotask(capNhat);
  return list;
}
