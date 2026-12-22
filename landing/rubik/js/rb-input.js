/* Cử chỉ trên canvas: kéo vào khối = xoay lớp bám ngón tay (tự hiểu trục từ mặt + hướng kéo; hàng/cột GIỮA = lát M/E/S),
 * thả = quán tính + snap 90°; kéo ngoài khối = orbit (góc nhìn, không đổi logic) có quán tính; 2 ngón: chụm = zoom,
 * vuốt = x/y, vặn = z (rb-two-finger.js); lăn chuột = zoom; chạm 2 lần = về góc mặc định.
 * Chế độ điều khiển (RB.set 'ctl'): zones = vuốt vùng (rb-swipe-zones.js, mặc định cảm ứng) · drag = kéo theo ô (như trên) · keys = chỉ bàn phím
 * (kéo chỉ orbit). Đệm lề 20px chống vuốt-về iOS. Chuột (desktop) dùng cùng Pointer Events.
 * NHẬP TAY CHUNG (bàn phím ảo rb-keypad, phím máy rb-keymap, kéo): userMove(m, source) -> true nếu cho xoay. Mỗi nước người dùng nhập
 * phát window 'rb:user-move' {move,t,source} (TRƯỚC bộ lọc); setFilter(fn(move,source)->bool|null) chặn nước (keypad.flash 'bad' + rung).
 * setViewLock(v): khoá góc nhìn (chế độ Tốc độ) - bỏ orbit/2 ngón. */
import * as THREE from 'three';
import { unlock } from './rb-audio.js';
import { get as pref } from './rb-set.js';
import { createTwoFinger } from './rb-two-finger.js';
import { createSwipeZones } from './rb-swipe-zones.js';
import { tick as buzz } from './rb-haptic.js';

const EDGE = 20, THRESH = 7, ORBIT = 0.0075, HALF = Math.PI / 2, DEF = { yaw: -0.6, pitch: 0, zoom: 1 };

export function createInput(canvas, scene, anim, opts = {}) {
  const cam = scene.camera, group = scene.cube.group, ray = new THREE.Raycaster(), ptrs = new Map();
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  let locked = false, filter = null, viewLocked = false, g = null, vyaw = 0, vpitch = 0, lastTap = { t: 0, x: 0, y: 0 }, anim2 = null, enabled = true;
  const view = scene.view, two = createTwoFinger(scene, anim, () => !locked), zones = createSwipeZones(canvas, scene, anim);
  const mode = () => pref('ctl', matchMedia('(pointer: coarse)').matches ? 'zones' : 'drag');   // zones = vuốt vùng · drag = kéo theo ô · keys = chỉ bàn phím
  const pts = () => [...ptrs.values()];
  function allow(m, source) {   // sự kiện trước, rồi bộ lọc
    dispatchEvent(new CustomEvent('rb:user-move', { detail: { move: m, t: performance.now(), source } }));
    if (!filter || filter(m, source)) return true;
    if (window.RB.keypad) window.RB.keypad.flash(m, 'bad');
    buzz(30); return false;
  }
  anim.setGuard((m) => allow(m, 'drag'));
  function userMove(m, source, opts) {
    if (locked || !enabled || !window.RB.dim.eng().valid(m) || !allow(m, source || 'keypad')) return false;
    anim.move(m, Object.assign({ source: 'user' }, opts)); return true;
  }

  function toScreen(local) {   // điểm cục bộ của khối -> px trong canvas
    const r = canvas.getBoundingClientRect(), p = group.localToWorld(local.clone()).project(cam);
    return new THREE.Vector2((p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height);
  }
  function pick(cx, cy) {   // trúng khối? trả { p (cục bộ), n (trục mặt), pos (mảnh) }
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), cam);
    const hit = ray.intersectObject(group, true)[0]; if (!hit) return null;
    const p = group.worldToLocal(hit.point.clone()), ab = [Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)], ax = ab.indexOf(Math.max(...ab));
    const n = [0, 0, 0]; n[ax] = Math.sign(p.getComponent(ax)) || 1;
    const dm = window.RB.dim, k = (dm.get() - 1) / 2, lc = (v) => Math.max(0, Math.min(dm.get() - 1, Math.floor(v * dm.get() / 3 + dm.get() / 2))) - k;   // ô theo đơn vị mảnh
    const pos = [0, 1, 2].map((i) => (i === ax ? n[ax] * k : lc(p.getComponent(i))));
    return { p, n: v3(n), ax, pos };
  }
  function beginLayer(h, s) {   // s = vector kéo (px). Trả g nếu bắt đầu xoay lớp
    const cands = [0, 1, 2].filter((i) => i !== h.ax).map((i) => { const t = new THREE.Vector3(); t.setComponent(i, 1); return t; });
    let best = null;
    cands.forEach((t) => {
      const ts = toScreen(h.p.clone().add(t)).sub(toScreen(h.p)), len = ts.length(), sc = s.dot(ts) / (len || 1);
      if (!best || Math.abs(sc) > Math.abs(best.sc)) best = { t, ts, len, sc };
    });
    const t = best.t.clone().multiplyScalar(Math.sign(best.sc) || 1), a = new THREE.Vector3().crossVectors(h.n, t);
    const c = Math.round((h.pos[0] * a.x + h.pos[1] * a.y + h.pos[2] * a.z) * 2) / 2;
    if (locked || anim.isBusy()) return null;   // c = 0: lát giữa
    const drag = anim.beginDrag(a, c); if (!drag) return null;
    const tsHat = toScreen(h.p.clone().add(t)).sub(toScreen(h.p)); const unit = tsHat.length(); tsHat.normalize();
    return { kind: 'layer', drag, tsHat, unit, samples: [], ang: 0 };
  }
  function down(e) {
    if (!enabled || (e.pointerType !== 'mouse' && (e.clientX < EDGE || e.clientX > innerWidth - EDGE))) return;
    unlock(); scene.setSpin(false); scene.hold(600); stopInertia();
    canvas.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2 && viewLocked) { ptrs.delete(e.pointerId); return; }
    if (ptrs.size === 2) { cancelLayer(); const [a, b] = pts(); two.begin(a, b); g = { kind: 'pinch' }; return; }
    if (ptrs.size > 2) return;
    g = { kind: 'pending', x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: 0, hit: mode() === 'drag' ? pick(e.clientX, e.clientY) : null, zone: mode() === 'zones'
      && zones.inside(e.clientX, e.clientY), lx: e.clientX, ly: e.clientY, lt: performance.now() };
  }
  function cancelLayer() { if (g && g.kind === 'layer') g.drag.release(0); }
  function move(e) {
    const p = ptrs.get(e.pointerId); if (!p || !g) return;
    const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
    if (g.kind === 'pinch') {
      if (ptrs.size < 2) return; const [a, b] = pts(); two.move(a, b); return;
    }
    const now = performance.now();
    if (g.kind === 'pending') {
      const dx = e.clientX - g.x0, dy = e.clientY - g.y0; g.moved = Math.max(g.moved, Math.hypot(dx, dy));
      if (g.moved < THRESH) return;
      if (g.zone) {   // vuốt vùng: nước nhả ngay khi vượt ngưỡng, không chờ thả
        const z = zones.plan(g.x0, g.y0, dx, dy); if (z === 'wait') return;
        if (z && z.move) userMove(z.move, 'swipe', window.RB.speed ? window.RB.speed.opts() : undefined);
        g = { kind: 'swiped' }; return;
      }
      const lay = g.hit ? beginLayer(g.hit, new THREE.Vector2(dx, dy)) : null;
      g = lay ? Object.assign(lay, { x0: g.x0, y0: g.y0 }) : { kind: viewLocked ? 'idle' : 'orbit' };
    }
    if (g.kind === 'layer') {
      const s = new THREE.Vector2(e.clientX - g.x0, e.clientY - g.y0);
      g.ang = s.dot(g.tsHat) / g.unit / 1.5; g.drag.setAngle(g.ang);
      g.samples.push([now, g.ang]); while (g.samples.length > 2 && now - g.samples[0][0] > 90) g.samples.shift();
    } else if (g.kind === 'orbit') {
      const dx = e.clientX - px, dy = e.clientY - py, ORB = ORBIT * pref('sens', 1), dt = Math.max(8, now - (g.lt || now)) / 1000; g.lt = now;
      scene.setView({ yaw: view.yaw + dx * ORB, pitch: clampP(view.pitch + dy * ORB) });
      vyaw = vyaw * 0.6 + (dx * ORB / dt) * 0.4; vpitch = vpitch * 0.6 + (dy * ORB / dt) * 0.4;
    }
  }
  const clampP = (v) => Math.max(-1.25, Math.min(1.25, v));
  function up(e) {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
    if (!g) return;
    if (g.kind === 'pinch') { if (ptrs.size < 2) { two.end(); g = ptrs.size ? { kind: 'orbit-wait' } : null; } return; }
    if (g.kind === 'layer') {
      const s = g.samples, n = s.length; let w = 0;
      if (n > 1) { const dt = (s[n - 1][0] - s[0][0]) / 1000; if (dt > 0.008 && performance.now() - s[n - 1][0] < 80) w = (s[n - 1][1] - s[0][1]) / dt; }
      g.drag.release(Math.max(-12, Math.min(12, w))); g = null; return;
    }
    if (g.kind === 'orbit') { if (performance.now() - (g.lt || 0) > 90) { vyaw = vpitch = 0; } else inertia(); g = null; return; }
    if (g.kind === 'pending') {
      const now = performance.now();
      if (g.moved < THRESH && now - g.t0 < 320) {
        if (now - lastTap.t < 330 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 32) { resetView(); lastTap.t = 0; }
        else lastTap = { t: now, x: e.clientX, y: e.clientY };
      }
    }
    g = null;
  }
  let offInertia = null;
  function stopInertia() { if (offInertia) { offInertia(); offInertia = null; } if (anim2) { anim2(); anim2 = null; } vyaw = vpitch = 0; }
  function inertia() {
    if (scene.reduce) return;
    offInertia = scene.addTicker((dt) => {
      const k = Math.exp(-3.2 * dt); vyaw *= k; vpitch *= k;
      scene.setView({ yaw: view.yaw + vyaw * dt, pitch: clampP(view.pitch + vpitch * dt) });
      if (Math.abs(vyaw) + Math.abs(vpitch) < 0.03) { offInertia(); offInertia = null; return false; }
      return true;
    });
  }
  function resetView() {
    stopInertia(); const to = { yaw: DEF.yaw + Math.PI * 2 * Math.round((view.yaw - DEF.yaw) / (Math.PI * 2)), pitch: 0, zoom: 1 };
    if (scene.reduce) { scene.setView(to); return; }
    const from = { ...view }; let t = 0;
    anim2 = scene.addTicker((dt) => {
      t = Math.min(1, t + dt / 0.55); const e = 1 - Math.pow(1 - t, 3);
      scene.setView({ yaw: from.yaw + (to.yaw - from.yaw) * e, pitch: from.pitch + (to.pitch - from.pitch) * e, zoom: from.zoom + (to.zoom - from.zoom) * e });
      if (t >= 1) { anim2(); anim2 = null; return false; } return true;
    });
  }
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); scene.setView({ zoom: Math.max(0.6, Math.min(1.7, view.zoom * Math.exp(e.deltaY * 0.0012))) }); scene.hold(300); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  return { resetView, userMove, setFilter(f) { filter = typeof f === 'function' ? f : null; }, setViewLock(v) { viewLocked = !!v; },
    setLayerLock(v) { locked = !!v; }, setEnabled(v) { enabled = !!v; if (!v) { cancelLayer(); g = null; ptrs.clear(); } } };
}
