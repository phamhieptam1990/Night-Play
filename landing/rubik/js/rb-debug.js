/* Trang ?debug=1: bảng số liệu sống để thử trên máy thật (nạp động từ rb-main.js chỉ khi có ?debug=1). Cập nhật mỗi 500ms.
 * Hiện: FPS (đo bằng rAF), nấc chất lượng, renderer GPU, DPR/kích thước canvas, số draw call + tam giác + texture, trạng thái khối, tab/theme, độ trễ chạm, hỗ trợ rung/camera/PWA.
 * Chạm vào bảng = ẩn/hiện. */
export function createDebug(scene) {
  const el = document.createElement('pre'); el.id = 'rb-debug'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el);
  const gl = scene.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  let frames = 0, fps = 0, t0 = performance.now(), lat = 0, cam = '?';
  (function loop(ts) { frames++; const d = ts - t0; if (d >= 500) { fps = Math.round(frames * 1000 / d); frames = 0; t0 = ts; } requestAnimationFrame(loop); })(t0);
  addEventListener('pointerdown', () => { const a = performance.now(); requestAnimationFrame(() => { lat = Math.round(performance.now() - a); }); }, true);
  if (navigator.permissions) navigator.permissions.query({ name: 'camera' }).then((r) => { cam = r.state; r.onchange = () => { cam = r.state; }; }).catch(() => { cam = 'n/a'; });
  const q = () => (window.RB.quality ? window.RB.quality.level() : '?');
  function upd() {
    const i = scene.renderer.info, c = scene.canvas || document.getElementById('rb-canvas'), st = window.RB.anim ? window.RB.anim.getState() : '';
    el.textContent = ['fps ' + fps + ' (đo 2s: ' + (window.RB.quality ? window.RB.quality.fps() : 0) + ')', 'chất lượng nấc ' + q() + ' · pref ' + (window.RB.quality ? window.RB.quality.pref() : '?'),
      'gpu ' + gpu,
      'dpr ' + scene.renderer.getPixelRatio() + ' · canvas ' + c.width + 'x' + c.height, 'draw ' + i.render.calls + ' · tri ' + i.render.triangles + ' · tex ' + i.memory.textures + ' · geo ' + i.memory.geometries,
      'tab ' + document.body.dataset.tab + ' · theme ' + document.documentElement.getAttribute('data-rb-theme') + ' · fs ' + document.documentElement.getAttribute('data-rb-fs'),
      'trễ chạm ' + lat + 'ms · rung ' + (navigator.vibrate ? 'có' : 'không'),
      'camera ' + cam + ' · PWA ' + (window.RB.install && window.RB.install.standalone() ? 'đã cài' : 'chưa') + ' · lần dùng ' + (window.RB.install ? window.RB.install.visits() : '?'),
      'state ' + st].join('\n');
  }
  el.addEventListener('click', () => el.classList.toggle('min')); el.style.pointerEvents = 'auto';
  setInterval(upd, 500); upd();
}
