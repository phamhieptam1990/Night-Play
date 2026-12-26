// Bộ vẽ three.js chung (tách từ cách dựng canvas/loop của Vũ Trụ): canvas + scene + camera, resize theo DPR của bậc chất lượng, vòng lặp dt, tự hạ độ phân giải.
import * as THREE from '../lib/three.module.min.js';
import { makeQuality, makeAdapt } from './kp-quality.js';

export function createRenderer(canvas, { battery = false, quality = 'auto', fov = 55 } = {}) {
  const q = makeQuality(battery, quality);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !q.mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 400);
  const ticks = [];
  let raf = 0, last = performance.now(), running = true;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(q.dpr()); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const adapt = makeAdapt(q, resize);
  const plain = () => renderer.render(scene, camera);
  let draw = plain;   // thế giới nào cần hậu kỳ riêng thì gọi setRender(fn); mặc định vẽ thẳng
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    adapt(dt);
    for (const f of ticks) f(dt, now / 1000);
    draw();
  };
  addEventListener('resize', resize); resize(); raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; last = performance.now(); });
  return { THREE, renderer, scene, camera, quality: q, onTick: (f) => ticks.push(f), resize, setRender: (fn) => { draw = fn || plain; }, stop: () => cancelAnimationFrame(raf), info: () => renderer.info.render };
}
