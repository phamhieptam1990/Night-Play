/* rb-orient.js - nút "Về hướng chuẩn": ẩn khi khối ở hướng chuẩn, tự hiện khi camera bị kéo lệch > 20° hoặc định hướng cả khối đổi (x y z, con quay).
 * Hướng chuẩn: bài học bắt đầu bằng 'z2' = TRẮNG Ở ĐÁY, XANH LÁ Ở TRƯỚC; mọi nơi khác = hướng của khối đã giải (SOLVED: trắng trên, xanh lá trước; quy ước xáo WCA).
 * Bấm: camera về góc mặc định (RB.input.resetView) + áp nước xoay cả khối x/y/z đưa tâm về chuẩn (nước thật: lịch sử/hoàn tác vẫn đúng, trạng thái mặt không đổi).
 * Chỉ khối 3×3 (tâm cỡ khác không đổi hướng bằng x y z ở đây). Không hiện ở bài "Cầm khối đúng cách" (noorient) để khỏi lộ đáp án. API: RB.orient = { update(), isOn() }. */
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const CEN = [4, 13, 22, 31, 40, 49], DEFY = -0.6, TH = 20 * Math.PI / 180;
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5l4.5 2.4v4.7L12 16l-4.5-2.4V8.9L12 6.5z"/><path d="M7.5 8.9L12 11.3l4.5-2.4M12 11.3V16"/><path d="M20 12a8 8 0 01-14.5 4.6M4 12a8 8 0 0114.5-4.6M18.5 3.5v4h-4M5.5 20.5v-4h4"/></svg>';

export function createOrient({ scene, anim, input }) {
  const RB = window.RB, S = RB.state, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/rb-orient.css', import.meta.url).href; document.head.appendChild(l);
  const b = document.createElement('button'); b.id = 'rb-orient'; b.type = 'button'; b.hidden = true; b.innerHTML = SVG; document.body.appendChild(b);
  let on = false, busy = false;
  const refSeq = () => { const L = RB.lessonNow; return L && /^z2/.test(L.setup || '') ? ['z2'] : []; };
  const labels = () => { b.setAttribute('aria-label', tr('Về hướng chuẩn', 'Back to standard view')); b.title = b.getAttribute('aria-label'); };
  function off() {   // camera lệch không tính khi khối đang tự xoay nhẹ ở màn chờ
    if (RB.dim && RB.dim.get && RB.dim.get() !== 3) return null; const st = anim.getState(), ref = S.applySeq(S.SOLVED, refSeq()), n = S.normalize(st);
    if (!n) return null; const bad = CEN.some((i) => st.charAt(i) !== ref.charAt(i));
    const dy = Math.abs(((scene.view.yaw - DEFY + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    return { bad, cam: !scene.spinning && (dy > TH || Math.abs(scene.view.pitch) > TH), rot: bad ? n.rot.concat(refSeq()) : [] };
  }
  function place() {   // ngay trên vật cản thấp nhất (sheet, bàn phím, hàng nút, thanh tab), góc phải = vùng ngón cái
    let top = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tab-h')) || 80);
    ['#rb-sheet', '#rb-keypad', '#rb-lesson-ctl', '#rb-controls'].forEach((q) => { const e = document.querySelector(q); if (e && !e.hidden && getComputedStyle(e).display !== "none") { [e].concat([...e.querySelectorAll('button')]).forEach((x) => { const r = x.getBoundingClientRect(); if (r.height && r.top > innerHeight * .3) top = Math.min(top, r.top); }); } });
    b.style.bottom = Math.round(innerHeight - top + 10) + 'px';
  }
  function update() {
    const o = off(), L = RB.lessonNow, show = !!o && (o.bad || o.cam) && !(L && L.noorient) && document.body.dataset.tab !== 'cai-dat' && !document.body.classList.contains('rbt-focus');   // rbt-focus = đồng hồ Hẹn giờ đang chạy
    if (show !== on) { on = show; b.hidden = false; b.classList.toggle('on', on); if (!on) setTimeout(() => { if (!on) b.hidden = true; }, 220); }
    if (on) place();
  }
  b.addEventListener('click', async () => {
    if (busy) return; busy = true; const o = off(); input.resetView && input.resetView();
    if (o && o.rot.length) { for (const m of o.rot) { for (let i = 0; i < 60 && anim.isBusy(); i++) await wait(30); anim.move(m, { speed: 1.8, source: 'user' }); } }
    busy = false; setTimeout(update, 700);
  });
  scene.addTicker(() => { update(); return false; });
  anim.on('commit', update); anim.on('idle', update); addEventListener('rb:lang', labels); addEventListener('resize', update); labels(); b.hidden = true;
  RB.orient = { update, isOn: () => on };
}
