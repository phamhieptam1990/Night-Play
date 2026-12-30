/* rb-orient.js - nút "Về hướng chuẩn": ẩn khi khối ở hướng chuẩn (hình khối trong mũi tên vòng), tự hiện khi camera bị kéo lệch > 20° hoặc định hướng cả khối đổi (x y z, con quay).
 * Hướng chuẩn: bài học bắt đầu bằng 'z2' = TRẮNG Ở ĐÁY, XANH LÁ Ở TRƯỚC; mọi nơi khác = hướng của khối đã giải (SOLVED: trắng trên, xanh lá trước; quy ước xáo WCA).
 * Bấm: camera về góc mặc định (RB.input.resetView) + áp nước xoay cả khối x/y/z đưa tâm về chuẩn (nước thật: lịch sử/hoàn tác vẫn đúng, trạng thái mặt không đổi).
 * Chỉ khối 3×3 (tâm cỡ khác không đổi hướng bằng x y z ở đây). Không hiện ở bài "Cầm khối đúng cách" (noorient) để khỏi lộ đáp án. API: RB.orient = { update(), isOn(), reset() }; bàn phím mở thì nút nổi nằm mép TRÁI (cột nút đã ở mép phải). */
import { toast } from './rb-toast.js';
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const CEN = [4, 13, 22, 31, 40, 49], DEFY = -0.6, TH = 20 * Math.PI / 180;
// Khối lập phương trong mũi tên vòng = "xoay khối về thẳng" (không dùng ngôi nhà: nhà chỉ có nghĩa về trang chủ, rb-home.js)
export const ORIENT_ICON = '<path d="M12 7.6l3.8 2.2v4.4L12 16.4l-3.8-2.2V9.8zM8.2 9.8L12 12l3.8-2.2M12 12v4.4"/><path d="M21 12a9 9 0 1 1-2.8-6.5M18.6 2.4l-.4 3.3-3.3-.2"/>';
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ORIENT_ICON + '</svg>';

export function createOrient({ scene, anim, input }) {
  const RB = window.RB, S = RB.state, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/rb-orient.css', import.meta.url).href; document.head.appendChild(l);
  const b = document.createElement('button'); b.id = 'rb-orient'; b.type = 'button'; b.hidden = true; b.innerHTML = SVG; document.body.appendChild(b);
  let on = false, busy = false;
  const refSeq = () => { const L = RB.lessonNow; return L && /^z2/.test(L.setup || '') ? ['z2'] : []; };
  const labels = () => { b.setAttribute('aria-label', tr('Về hướng chuẩn', 'Back to standard view')); b.title = tr('Về hướng chuẩn: đưa khối về thẳng', 'Back to standard view: straighten the cube'); };
  function off() {   // camera lệch không tính khi khối đang tự xoay nhẹ ở màn chờ
    if (RB.dim && RB.dim.get && RB.dim.get() !== 3) return null; const st = anim.getState(), ref = S.applySeq(S.SOLVED, refSeq()), n = S.normalize(st);
    if (!n) return null; const bad = CEN.some((i) => st.charAt(i) !== ref.charAt(i));
    const dy = Math.abs(((scene.view.yaw - DEFY + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    return { bad, cam: !scene.spinning && (dy > TH || Math.abs(scene.view.pitch) > TH), rot: bad ? n.rot.concat(refSeq()) : [] };
  }
  function place() {   // góc dưới phải VÙNG KHỐI (#rb-usable), ngay trên vật cản thấp nhất nằm cùng cột (sheet, bàn phím, hàng nút, chip phím tắt)
    const u = document.getElementById('rb-usable'), ur = u ? u.getBoundingClientRect().right : innerWidth;
    const kpLeft = document.body.classList.contains('rb-kp-on');   // cột nút đã chiếm mép phải (cả ngang lẫn dọc)
    const right = Math.max(14, Math.round(innerWidth - ur) + 14), x0 = kpLeft ? 14 : innerWidth - right - 48, x1 = x0 + 48;
    let top = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tab-h')) || 80);
    ['#rb-sheet', '#rb-keypad', '#rb-lesson-ctl', '#rb-controls', '.rb-kh-chip'].forEach((q) => {
      const e = document.querySelector(q); if (!e || e.hidden || getComputedStyle(e).display === 'none') return;
      [e].concat([...e.querySelectorAll('button')]).forEach((x) => {
        const r = x.getBoundingClientRect(); if (r.height && r.right > x0 && r.left < x1 && r.top > innerHeight * .3) top = Math.min(top, r.top);
      });
    });
    b.style.left = kpLeft ? '14px' : 'auto'; b.style.right = kpLeft ? 'auto' : right + 'px'; b.style.bottom = Math.round(innerHeight - top + 10) + 'px';
  }
  function update() {
    const o = off(), L = RB.lessonNow, show = !!o && (o.bad || o.cam) && !(L && L.noorient) && document.body.dataset.tab !== 'cai-dat' && !document.body.classList.contains('rbt-focus');   // rbt-focus = đồng hồ Hẹn giờ đang chạy
    if (show !== on) { on = show; b.hidden = false; b.classList.toggle('on', on); if (!on) setTimeout(() => { if (!on) b.hidden = true; }, 220); }
    if (on) place();
  }
  b.addEventListener('click', () => reset());
  async function reset() {
    if (busy) return; busy = true; const o = off(); input.resetView && input.resetView();
    if (o && o.rot.length) { for (const m of o.rot) { for (let i = 0; i < 60 && anim.isBusy(); i++) await wait(30); anim.move(m, { speed: 1.8, source: 'user' }); } }
    busy = false; toast(tr('Đã về hướng chuẩn', 'Back to standard view')); setTimeout(update, 700);
  }
  scene.addTicker(() => { update(); return false; });
  anim.on('commit', update); anim.on('idle', update); addEventListener('rb:lang', labels); addEventListener('resize', update); labels(); b.hidden = true;
  RB.orient = { update, isOn: () => on, reset };
}
