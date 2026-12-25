// Giàn máy quay: quỹ đạo quanh mục tiêu (yaw/pitch/r), tween có easing trả Promise, trôi chậm, rung tay nhẹ, lệch khung (hành tinh ở 1/3), nhập liệu chạm/kéo/chụm.
import * as THREE from 'three';

const EASE = { io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, lin: t => t, snap: t => (t < 1 ? 0 : 1) };
const KEYS = ['yaw', 'pitch', 'r', 'fov', 'fx', 'fy', 'roll'];

export function createRig(camera) {
  const s = { yaw: 0.35, pitch: 0.6, r: 100, fov: 50, fx: 0, fy: 0, roll: 0, minR: 1, maxR: 300 };
  const target = new THREE.Vector3(), live = new THREE.Vector3(), tmp = new THREE.Vector3();
  const rig = { s, target, follow: null, drift: { yaw: 0, pitch: 0, r: 0 }, shake: 1, motion: true, lastInput: -99, t: 0, tween: null, pitchMin: -1.3, pitchMax: 1.45 };
  rig.link = null; // link(): yaw gốc theo thân đang theo dõi; yaw thực = s.yaw + link()
  rig.setLink = fn => { s.yaw += (rig.link ? rig.link() : 0) - (fn ? fn() : 0); rig.link = fn; };
  // to({yaw,pitch,r,fov,fx,fy,roll, target: Vector3|null, follow: fn|null}, dur, ease) -> Promise khi xong
  rig.to = (p, dur = 1.2, ease = 'io') => new Promise(res => {
    if (rig.tween) rig.tween.res();
    const d = rig.motion ? dur : 0.01, from = { ...s, target: target.clone() };
    rig.tween = { t: 0, dur: Math.max(0.01, d), from, to: p, ease: EASE[ease] || EASE.io, res };
    if ('follow' in p) rig.follow = p.follow;
  });
  rig.set = p => { Object.assign(s, p); if (p.target) target.copy(p.target); };
  rig.step = (dt, t) => {
    rig.t = t; const tw = rig.tween;
    if (tw) {
      tw.t += dt; const k = Math.min(1, tw.t / tw.dur), e = tw.ease(k);
      KEYS.forEach(key => { if (tw.to[key] != null) s[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * e; });
      const dest = tw.to.follow ? tw.to.follow(live) : tw.to.target || null;
      if (dest) target.lerpVectors(tw.from.target, dest, e);
      else if (rig.follow) { rig.follow(live); target.copy(live); } // tween chỉ đổi khung (fx/fy/r): vẫn bám thiên thể, hết tween không nhảy
      if (k >= 1) { rig.tween = null; tw.res(); }
    } else if (rig.follow) { rig.follow(live); target.copy(live); }
    if (!rig.tween && rig.motion && t - rig.lastInput > 3) { s.yaw += rig.drift.yaw * dt; s.pitch += rig.drift.pitch * dt; s.r = Math.min(s.maxR, Math.max(s.minR, s.r + rig.drift.r * dt)); }
    return rig;
  };
  rig.apply = (aspect, t) => {
    const cp = Math.cos(s.pitch), sh = rig.motion ? rig.shake : 0;
    const nx = sh * (Math.sin(t * 0.7) + 0.6 * Math.sin(t * 1.9 + 1)) * 0.0011, ny = sh * (Math.sin(t * 0.9 + 2) + 0.6 * Math.sin(t * 2.3)) * 0.0009, nr = sh * Math.sin(t * 0.5 + 4) * 0.0016;
    const yaw = s.yaw + (rig.link ? rig.link() : 0) + nx, pitch = s.pitch + ny, cpp = Math.cos(pitch);
    camera.position.set(target.x + s.r * cpp * Math.sin(yaw), target.y + s.r * Math.sin(pitch), target.z + s.r * cpp * Math.cos(yaw));
    camera.up.set(0, 1, 0); camera.lookAt(target); if (s.roll || nr) camera.rotateZ(s.roll + nr);
    camera.aspect = aspect; camera.fov = s.fov; camera.updateProjectionMatrix();
    const e = camera.projectionMatrix.elements; e[8] = -s.fx; e[9] = -s.fy; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld(true);
  };
  // ---- nhập liệu
  const ptr = new Map(); let down0 = null, pinchD = 0, pinchR = 0, onTap = null, enabled = () => true;
  rig.bind = (canvas, tapFn, enabledFn) => {
    onTap = tapFn; if (enabledFn) enabled = enabledFn;
    canvas.addEventListener('pointerdown', e => {
      if (!enabled()) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture?.(e.pointerId); rig.lastInput = rig.t;
      if (ptr.size === 1) down0 = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
      else { down0 = null; const [a, b] = [...ptr.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y); pinchR = s.r; }
    });
    canvas.addEventListener('pointermove', e => {
      const p = ptr.get(e.pointerId); if (!p || !enabled()) return; rig.lastInput = rig.t;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinchD) s.r = Math.min(s.maxR, Math.max(s.minR, pinchR * pinchD / d)); return; }
      if (rig.tween) return;
      if (down0) down0.moved += Math.abs(dx) + Math.abs(dy);
      s.yaw -= dx * 0.006; s.pitch = Math.max(rig.pitchMin, Math.min(rig.pitchMax, s.pitch + dy * 0.006));
    });
    const end = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); pinchD = 0;
      if (down0 && ptr.size === 0 && down0.moved < 10 && performance.now() - down0.t < 500 && onTap) onTap(e.clientX, e.clientY);
      if (ptr.size === 0) down0 = null; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { if (!enabled()) return; s.r = Math.min(s.maxR, Math.max(s.minR, s.r * (1 + e.deltaY * 0.001))); rig.lastInput = rig.t; }, { passive: true });
  };
  rig.pointerCount = () => ptr.size;
  return rig;
}
