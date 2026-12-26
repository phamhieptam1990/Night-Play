/* Thông báo chữ ngắn vài giây (#rb-toast, kiểu ở css/rb-help.css), dùng chung: tờ Giải giúp, nút Tốc độ, nút Về hướng chuẩn. */
let timer = 0;
export function toast(text) {
  let el = document.getElementById('rb-toast');
  if (!el) { el = document.createElement('div'); el.id = 'rb-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => el.classList.remove('on'), 2600);
}
