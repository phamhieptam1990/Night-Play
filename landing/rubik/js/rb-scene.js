/* Cảnh three.js: renderer (DPR<=2), camera tự co theo khung, khối tự xoay nhẹ. Đứng yên: trần 30 FPS; dừng khi tab ẩn hoặc không ở tab Chơi. */
import * as THREE from 'three';
import { makeMaterials } from './rb-materials.js';
import { buildCube } from './rb-cubies.js';
import { createEnv } from './rb-env.js';
import { createShadow } from './rb-shadow.js';

const IDLE_MS = 1000 / 30, FILL = 0.74, FILL_PLAY = 0.85, FILL_KP = 0.94, FILL_LESSON_SMALL = 0.9, FOV = 30, SPIN = 0.32;   // FILL: bề rộng khối / bề rộng khung; FILL_PLAY: tab Chơi khi bàn phím đóng
const TWO_COL = '(min-width: 900px) and (min-height: 501px) and (max-height: 820px) and (orientation: landscape)';   // khớp rb-wide.css mục 3

export function createScene(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;   // Neutral giữ đỏ là đỏ, cam là cam (ACES làm hồng)
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const mats = makeMaterials(), cube = buildCube(mats), env = createEnv(renderer, scene), shadow = createShadow(-1.62);
  const pivot = new THREE.Group(); pivot.add(cube.group); 
  scene.add(pivot, shadow.mesh);

  let avoid = null, maxDpr = 2, quality = 0, mode = 'dark', active = true, raf = 0, last = 0, reduce = !!opts.reduceMotion, W = 1, H = 1, baseDist = 10, hot = false, hotUntil = 0, spinOn = false;
  // Xoay nền chỉ khi bật "Khối tự xoay khi chờ" (RB.set 'spin', mặc định tắt), không Giảm chuyển động và khối còn ở màn chờ (đã giải, chưa đi nước nào)
  const wantSpin = () => !!(window.RB && window.RB.set && window.RB.set.get('spin', false));
  function idleCube() {
    const R = window.RB, a = R && R.anim; if (!a) return true;
    return !a.isBusy() && R.dim.eng().isSolved(a.getState()) && !(R.controls && R.controls.history().length);
  }
  const maySpin = () => !reduce && wantSpin() && idleCube();
  spinOn = maySpin();
  addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (k === 'spin') spinOn = maySpin(); else if (k === '*') spinOn = spinOn && maySpin(); });
  const view = { yaw: -0.6, pitch: 0, zoom: 1 }, tilt = { x: 0, y: 0 }, tickers = new Set(), dir = new THREE.Vector3();
  pivot.rotation.order = 'YXZ';
  const az = THREE.MathUtils.degToRad(32), el = THREE.MathUtils.degToRad(27);

  let lastFill = '';
  const key = () => fillNow() + document.body.dataset.tab;
  const fillNow = () => { const b = document.body, c = b.classList;
    if (c.contains('rb-kp-on') && matchMedia(TWO_COL).matches) return FILL_PLAY;   // bàn phím ở cột phải (rb-wide.css mục 3): khối to như tab Chơi
    if (c.contains('rb-lesson') && c.contains('rb-kp-on') && innerWidth <= 600) return c.contains('rb-flabels-on') ? .8 : innerHeight <= 640 ? FILL_KP : .84;   // bài + bàn phím: khối gần bằng tab Chơi
    if (b.classList.contains('rb-kp-on') && innerHeight <= 640 && innerWidth <= 600) return FILL_KP; if (b.classList.contains('rb-lesson') && !b.classList.contains('rb-kp-on') && innerHeight <= 640 && innerWidth <= 600)
      return FILL_LESSON_SMALL;   // máy thấp: khối trong bài to hết cỡ
    return b.dataset.tab === 'choi' && !b.classList.contains('rb-kp-on') && !b.classList.contains('rb-lesson') ? FILL_PLAY : FILL; };
  function fit() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr)); renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Canvas phủ tới sát đáy; khối chỉ nằm trong vùng dùng được (#rb-usable: dưới băng, trên dải điều khiển).
    const u = document.getElementById('rb-usable'), ur = u ? u.getBoundingClientRect() : null;
    const okU = ur && ur.height > 60 && ur.width > 60, uTop = okU ? ur.top - r.top : 0, uH = okU ? ur.height : H, uLeft = okU ? ur.left - r.left : 0, uW = okU ? ur.width : W;
    const R = 2.7, half = THREE.MathUtils.degToRad(FOV / 2);
    const tanV = Math.tan(half) * (uH / H), tanH = Math.tan(half) * camera.aspect * (uW / W), tan = Math.min(tanV, tanH);
    const fill = fillNow(); lastFill = key();
    baseDist = R / (fill * tan * 1.0);
    let cx = uLeft + uW / 2, cy = uTop + uH / 2;   // px: tâm khối = tâm vùng dùng được
    if (avoid) {   // ô nhìn phía sau: dời/thu khối (hình cầu bao R) cho bbox không giao ô
      const a = avoid(), rho = (fill * tan / Math.tan(half)) * (H / 2), g = 8;
      if (a && a.width > 8) {
        const q = { l: a.left - r.left - g, t: a.top - r.top - g, r: a.right - r.left + g, b: a.bottom - r.top + g };
        if (cx + rho > q.l && cx - rho < q.r && cy + rho > q.t && cy - rho < q.b) {
          const rA = Math.max(20, Math.min(rho, (q.l - uLeft - 4) / 2)), rB = Math.max(20, Math.min(rho, (uTop + uH - q.b) / 2, uW / 2));
          const useA = rA >= rB, rn = useA ? rA : rB;
          if (useA) cx = uLeft + 4 + rn; else cy = uTop + uH - rn;
          baseDist *= rho / rn;
        }
      }
    }
    camera.setViewOffset(W, H, -(cx - W / 2), -(cy - H / 2), W, H);
    dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    placeCamera(); camera.updateProjectionMatrix();
  }
  function placeCamera() { camera.position.copy(dir).multiplyScalar(baseDist * view.zoom); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(true); }
  function applyView() { pivot.rotation.set(view.pitch + tilt.x, view.yaw + tilt.y, 0); pivot.updateMatrixWorld(true); }
  function draw(ts) {
    raf = 0; if (!active || document.hidden) return;
    raf = requestAnimationFrame(draw);
    if (!hot && ts - last < IDLE_MS - 2) return;
    const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0; last = ts;
    let need = performance.now() < hotUntil;
    tickers.forEach((fn) => { if (fn(dt, ts)) need = true; });
    hot = need;
    if (spinOn && !idleCube()) spinOn = false;   // khối đang chơi dở: thôi xoay, không tự chạy lại
    if (spinOn && !hot && !reduce) view.yaw += dt * SPIN;
    applyView(); renderer.render(scene, camera);
  }
  function start() { if (!raf && active && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  const api = {
    cube, mats, pivot, camera, renderer, scene,
    setTheme(m) { mode = m; renderer.toneMappingExposure = m === 'dark' ? 1.12 : 1.0; mats.setTheme(m); env.setTheme(m); shadow.setTheme(m); renderer.render(scene, camera); },
    setActive(a) { active = a; a ? start() : stop(); },
    setReduceMotion(v) { reduce = !!v; if (reduce) spinOn = false; },
    get reduce() { return reduce; },
    view, tilt, setSpin(v) { spinOn = !!v && maySpin(); }, get spinning() { return spinOn; },
    setView(p) { Object.assign(view, p); placeCamera(); applyView(); hot = true; },
    addTicker(fn) { tickers.add(fn); hot = true; return () => tickers.delete(fn); },
    hold(ms) { hotUntil = performance.now() + (ms || 400); hot = true; },
    get quality() { return quality; },
    setQuality(q) {   // 0 cao · 1 vừa (DPR<=1.5, tắt clearcoat) · 2 thấp (DPR 1, tắt cả bóng sàn)
      quality = q; maxDpr = [2, 1.5, 1][q] || 2; shadow.mesh.visible = q < 2; mats.setCoat(q === 0); fit(); renderer.render(scene, camera);
    },
    setAvoid(fn) { avoid = fn || null; this.resize(); },
    resize() { fit(); applyView(); renderer.render(scene, camera); },
    frame() { applyView(); renderer.render(scene, camera); },
    start, stop,
    dispose() { stop(); cube.dispose(); mats.dispose(); env.dispose(); shadow.dispose(); renderer.dispose(); }
  };
  canvas.addEventListener('webglcontextrestored', () => { env.rebuild(); mats.setTheme(mode); api.resize(); });
  new ResizeObserver(() => api.resize()).observe(canvas);
  // đổi tab / bài học / bàn phím: co dãn lại
  new MutationObserver(() => { if (key() !== lastFill) api.resize(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab', 'class'] });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  applyView(); fit(); api.setTheme(mode); start();
  return api;
}
