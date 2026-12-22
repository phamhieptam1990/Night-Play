/* rb-mascot.js - linh vật "Rubi" (khối Rubik biết nói) dẫn học. Phong cách Night mềm theo docs/MASCOT-ART-RULES.md: thân bo tròn, mặt = chữ ký.
 * Chữ ký khuôn mặt: mắt to tròn lệch một chút, MỘT chân mày nhướn bên phải, nốt tàn nhang trái. Đạo cụ nhận diện: bốn nhãn dán 4 màu ở 4 góc + ăng-ten sao.
 * API: RB.mascot = { create(size) -> HTMLElement (.rb-mascot), mood(el, 'idle'|'happy'|'think'), bubble(el, text) } và export createMascot.
 * Chỉ SVG path/ellipse/rect, màu qua biến CSS (css/rb-lesson.css), hoạt ảnh CSS (không filter, không rAF). */
const SVG = '<svg viewBox="0 0 256 256" role="img" aria-label="Rubi, linh vật dẫn học Rubik"><title>Rubi</title>' +
  '<ellipse class="m-sh" cx="128" cy="238" rx="72" ry="9"/>' +
  '<g class="m-ant"><path class="m-line" d="M128 46V22"/><circle class="m-star" cx="128" cy="16" r="9"/></g>' +
  '<g class="m-body"><rect class="m-b" x="30" y="42" width="196" height="184" rx="46"/>' +
  '<rect class="m-lid" x="46" y="50" width="164" height="16" rx="8"/>' +
  '<rect class="m-sa" x="48" y="76" width="36" height="32" rx="10"/><rect class="m-sb" x="172" y="76" width="36" height="32" rx="10"/>' +
  '<rect class="m-sc" x="48" y="178" width="36" height="32" rx="10"/><rect class="m-sd" x="172" y="178" width="36" height="32" rx="10"/></g>' +
  '<g class="m-face"><g class="m-eyes m-e-idle"><ellipse class="m-w" cx="100" cy="124" rx="17" ry="19"/><ellipse class="m-w" cx="156" cy="124" rx="17" ry="19"/>' +
  '<circle class="m-p" cx="103" cy="127" r="9"/><circle class="m-p" cx="159" cy="127" r="9"/><circle class="m-w" cx="107" cy="122" r="3.2"/><circle class="m-w" cx="163" cy="122" r="3.2"/></g>' +
  '<g class="m-eyes m-e-happy"><path class="m-arc" d="M84 130q16-26 32 0M140 130q16-26 32 0"/></g>' +
  '<path class="m-brow" d="M140 96q16-10 32 0"/><circle class="m-fr" cx="82" cy="150" r="2.2"/><circle class="m-fr" cx="90" cy="154" r="2.2"/><circle class="m-fr" cx="76" cy="156" r="2.2"/>' +
  '<path class="m-mouth m-m-idle" d="M110 160q18 14 36 0"/><path class="m-open m-m-happy" d="M108 156q20 30 40 0z"/>' +
  '<path class="m-mouth m-m-think" d="M114 164h28"/></g></svg>';

export function createMascot(size = 40) {
  const el = document.createElement('div');
  el.className = 'rb-mascot'; el.dataset.mood = 'idle'; el.style.setProperty('--ms', size + 'px'); el.innerHTML = SVG;
  return el;
}
export const setMood = (el, m) => { if (el) el.dataset.mood = m; };
let t = 0;
/* Hiện lời thoại: đặt chữ vào phần tử bong bóng (nếu có), trả về chính nó. */
export function say(bubbleEl, text) { if (bubbleEl) { bubbleEl.textContent = text; bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop');
  } return bubbleEl; }
/* Reo mừng: happy trong ms rồi quay lại mood cũ */
export function cheer(el, ms = 2200) { if (!el) return; const old = el.dataset.mood === 'happy' ? 'idle' : el.dataset.mood; el.dataset.mood = 'happy'; el.classList.add('jump');
  clearTimeout(t); t = setTimeout(() => { el.dataset.mood = old; el.classList.remove('jump'); }, ms); }
window.RB = window.RB || {};
window.RB.mascot = { create: createMascot, mood: setMood, bubble: say, cheer };
