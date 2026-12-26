// Renderer dùng chung: DPR theo bậc chất lượng (điện thoại <=1.5), dừng vẽ khi tab ẩn, đồng hồ fps (?fps=1). MSAA do pass hậu kỳ lo, không dùng antialias của canvas.
import * as THREE from 'three';
import { cfg, onQuality, isPhone } from './vt-quality.js';
import { frameMs } from './vt-power.js';
import { showNoGl } from './vt-nogl.js';

export const isSmall = () => Math.min(innerWidth, innerHeight) <= 600 || innerWidth <= 600;
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ratio = () => window.__vtShotDpr || Math.min(devicePixelRatio || 1, cfg().dpr, isPhone() ? 1.25 : 2);

// thử trên canvas phụ trước: máy không có WebGL2 (three r170 bắt buộc) thì khỏi gọi three, khỏi đổ lỗi đỏ ra console
function hasWebGl() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext(); return true;
  } catch (e) { return false; }
}

export function createRenderer(canvas) {
  if (!hasWebGl()) { showNoGl(); return null; } // máy tắt/không có WebGL: báo cho người dùng, vt-main dừng cảnh 3D
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }); }
  catch (e) { showNoGl(); throw e; }
  renderer.setClearColor(0x000000, 1); renderer.toneMapping = THREE.NoToneMapping;
  const listeners = [], size = { w: 1, h: 1 };
  function resize(force) {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, pr = ratio();
    if (!force && w === size.w && h === size.h && pr === renderer.getPixelRatio()) return;
    size.w = w; size.h = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); window.__vtDpr = pr;
    listeners.forEach(fn => fn(w, h));
  }
  addEventListener('resize', () => resize());
  // Xoay máy: iOS bắn resize khi bố cục chưa xong (clientWidth cũ -> hành tinh méo). Theo dõi chính canvas + đo lại sau khi xoay.
  const later = () => { resize(); [120, 350, 800].forEach((ms) => setTimeout(() => resize(), ms)); };
  addEventListener('orientationchange', later);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => resize());
  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(canvas);
  onQuality(() => resize(true));
  resize(true);
  return { renderer, size, resize, onResize: fn => { listeners.push(fn); fn(size.w, size.h); } };
}

// Vòng vẽ: tick(dt, t). Dừng hẳn khi document.hidden.
export function startLoop(tick, showFps, isActive) { // isActive() -> true khi đang thao tác/bay: được vẽ nhanh; không thì hạ trần FPS (vt-power.js)
  let last = performance.now(), raf = 0, acc = 0, frames = 0, el = null;
  if (showFps) { el = document.createElement('div'); el.className = 'vt-fps'; el.textContent = 'fps …'; document.body.appendChild(el); }
  window.__vtFps = { fps: 0, samples: [] };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (isActive && now - last < frameMs(isActive()) - 3) return; // bỏ khung thừa; dt tính từ lần vẽ trước
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    tick(dt, now / 1000); if (window.__vtAfterFrame) window.__vtAfterFrame(); // chụp ảnh (vt-share-capture) lấy canvas ngay sau khi vẽ
    acc += dt; frames++;
    if (acc >= 1) {
      const fps = Math.round(frames / acc); window.__vtFps.fps = fps; window.__vtFps.samples.push(fps);
      if (el) el.textContent = fps + ' fps · dpr ' + (window.__vtDpr || ''); acc = 0; frames = 0;
    }
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
  if (!document.hidden) run();
  return { run, stop };
}
