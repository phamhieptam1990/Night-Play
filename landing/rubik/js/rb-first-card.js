/* rb-first-card.js - màn khoe sau "Lần giải đầu tiên": ảnh 9:16 vẽ ngay trên máy (canvas 1080×1920) + link thách bạn giải cùng khối xáo (rb-share.js).
 * Không gửi gì lên máy chủ. API: open(rec) · draw(canvas, rec) · link(rec). */
import { drawCube } from './rb-mine-cube.js';
import { tr } from './rb-lesson-run.js';

export const link = (rec) => window.RB.share.url({ scr: rec.scr, m: '', total: rec.ms });
const clock = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

export function draw(cv, rec) {
  const RB = window.RB, S = RB.state, colors = RB.themes.colors(), x = cv.getContext('2d'), font = '-apple-system, system-ui, sans-serif';
  cv.width = 1080; cv.height = 1920;
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#202a5c'); g.addColorStop(1, '#0b0c12'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  const text = (s, y, size, color, weight) => {
    x.font = (weight || 700) + ' ' + size + 'px ' + font; x.fillStyle = color || '#ffffff'; x.textAlign = 'center'; x.fillText(s, 540, y, 1000);
  };
  text(tr('Mình giải được', 'I solved'), 210, 88);
  text(tr('khối Rubik!', 'the Rubik’s cube!'), 320, 104, '#ffd60a', 800);
  drawCube(x, S.applySeq(S.SOLVED, 'z2'), colors, 540, 850, 112);
  [[clock(rec.ms), tr('thời gian', 'time'), 200], [String(rec.moves), tr('nước xoay', 'moves'), 540], ['7/7', tr('tầng', 'floors'), 880]].forEach(([v, l, cx]) => {
    x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '800 84px ' + font; x.fillText(v, cx, 1380); x.fillStyle = '#aab4d8'; x.font = '500 40px ' + font; x.fillText(l, cx, 1440);
  });
  drawCube(x, S.applySeq(S.SOLVED, rec.scr), colors, 540, 1600, 36);
  text(tr('Thách bạn giải cùng khối xáo này', 'Can you solve the same scramble?'), 1800, 44, '#ffffff', 600);
  text('nightplay.vn/rubik', 1860, 40, '#8ab4ff', 600);
}

export function open(rec) {
  const RB = window.RB, P = RB.panel, cv = document.createElement('canvas'); let blob = null;
  draw(cv, rec); cv.toBlob((b) => { blob = b; }, 'image/png');   // tạo sẵn: iOS chỉ cho chia sẻ ngay trong lúc chạm
  const copy = () => {
    const u = link(rec), ok = () => P.toast('Đã chép link thách', 'Challenge link copied'), fail = () => P.toast('Không chép được link', 'Could not copy the link');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, fail); else fail();
  };
  const share = () => {
    const file = blob && new File([blob], 'rubik.png', { type: 'image/png' }), text = tr('Mình giải được khối Rubik! Bạn giải cùng khối này nhé: ', 'I solved the cube! Try the same one: ');
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], text: text + link(rec) }).catch((e) => { if (!e || e.name !== 'AbortError') save(); });
    } else save();
  };
  function save() {
    if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rubik.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  P.open({ mode: 'page', cls: 'rb-fc', title: () => tr('Lần giải đầu tiên', 'First full solve'), render(body) {
    body.innerHTML = '<img class="rb-fc-img" alt="' + tr('Ảnh khoe: mình giải được khối Rubik', 'Share card: I solved the cube') + '"><div class="rb-fc-row">' +
      '<button type="button" class="rb-fc-b main" data-a="share">' + tr('Chia sẻ ảnh', 'Share image') + '</button><button type="button" class="rb-fc-b" data-a="link">' +
      tr('Chép link thách', 'Copy challenge link') + '</button></div>';
    body.querySelector('img').src = cv.toDataURL('image/png');
    body.querySelector('.rb-fc-row').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) (b.dataset.a === 'share' ? share : copy)(); });
  } });
  if (RB.badges) RB.badges.check(true);
}
