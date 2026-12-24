/* Sân khấu 3D: máy ảnh tự đóng khung vừa mọi cỡ màn, thở nhẹ, lướt giữa các tầng; tự hạ chất lượng khi chậm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";

THREE.ColorManagement.enabled = false;

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(21, 1, 1, 400);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIR = new THREE.Vector3(), RIGHT = new THREE.Vector3(), UPV = new THREE.Vector3();
  /* tall 0..1: máy rất cao (điện thoại dài) thì nhìn cao và thẳng hơn, cảnh được kéo sâu nhẹ cho đầy màn */
  let tall = 0, view = null, portraitNow = false;
  const resized = [];
  function aim(portrait) {
    portraitNow = portrait;
    if (view) DIR.set(view.yaw, view.pitch + tall * (view.lift ?? 0.2), 1).normalize();
    else DIR.set(portrait ? 0.4 - 0.2 * tall : 0.5, portrait ? 0.64 + 0.22 * tall : 0.44, portrait ? 0.86 + 0.04 * tall : 0.86).normalize();
    RIGHT.crossVectors(new THREE.Vector3(0, 1, 0), DIR).normalize();
    UPV.crossVectors(DIR, RIGHT);
  }
  aim(false);
  const cur = { t: new THREE.Vector3(), d: 30 }, goal = { t: new THREE.Vector3(), d: 30 };
  let W = 1, H = 1, extra = 0, zoom = 0.89, safe = { top: 110, bottom: 84, side: 6 }, box = null, drag = 0, running = false, last = 0;
  let dpr = Math.min(devicePixelRatio || 1, 2), slow = 0, frames = 0, spent = 0;
  let rect = null;
  const hooks = [], stats = { fps: 0, calls: 0, tris: 0, dpr };

  function fit() {
    if (!box) return;
    const tanV = Math.tan((camera.fov * Math.PI) / 360), tanH = tanV * camera.aspect;
    /* cảnh nhìn thẳng (bảng nối dây, cửa sổ): không cho tràn mép */
    const side = view ? Math.max(4, safe.side) : safe.side;
    let fw = (W - side * 2) / W, fh = (H - safe.top - safe.bottom - extra) / H;
    if (rect) {
      /* cảnh nhỏ trong sổ tay: đóng khung vào đúng ô còn trống */
      fw = (rect.w - 8) / W; fh = rect.h / H;
      camera.setViewOffset(W, H, W / 2 - (rect.x + rect.w / 2), H / 2 - (rect.y + rect.h / 2), W, H);
    } else camera.setViewOffset(W, H, 0, (safe.bottom + extra - safe.top) / 2, W, H);
    const c = new THREE.Vector3(), v = new THREE.Vector3();
    c.set((box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2);
    /* canh giữa theo hình chiếu, rồi tính khoảng cách */
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      v.set(box[i & 1 ? 3 : 0], box[i & 2 ? 4 : 1], box[i & 4 ? 5 : 2]).sub(c);
      const q = [v.dot(RIGHT), v.dot(UPV), -v.dot(DIR)];
      pts.push(q);
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    let d = 0;
    for (const q of pts) d = Math.max(d, Math.abs(q[0] - mx) / (tanH * fw) - q[2], Math.abs(q[1] - my) / (tanV * fh) - q[2]);
    /* màn dọc: phóng gần thêm, cho mép sàn tràn nhẹ ra ngoài */
    const z = view ? zoom : Math.min(zoom, 1 - 0.11 * tall);
    goal.d = d * (!rect && ((H > W && W < 600) || H < 500) ? z : 1);
    goal.t.copy(c).addScaledVector(RIGHT, mx).addScaledVector(UPV, my);
  }
  function frame(boxNew, snap, more = 0, z = 0.89, v = null) {
    zoom = z;
    view = v;
    aim(portraitNow);
    box = boxNew;
    extra = more;
    fit();
    if (snap || reduce) { cur.t.copy(goal.t); cur.d = goal.d; place(performance.now() / 1000); }
  }
  function resize(fixed) {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    tall = H > W ? Math.max(0, Math.min(1, (H / W - 1.55) / 0.55)) : 0;
    aim(H > W);
    safe = H < 500 ? { top: 52, bottom: 58, side: 8 } : { top: Math.round(Math.min(150, H * 0.18)), bottom: 78, side: W < 600 ? -9 : 4 };
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    safe.top = Math.round(safe.top * (fs > 1.2 ? 1.25 : 1));
    renderer.setPixelRatio(typeof fixed === "number" ? fixed : Math.min(dpr, Math.max(1, Math.sqrt(2.8e6 / (W * H)))));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    resized.forEach((f) => f());
    fit();
  }
  function place(t) {
    const bob = reduce ? 0 : Math.sin(t * 0.55) * 0.12, sway = reduce ? 0 : Math.sin(t * 0.37) * 0.16;
    camera.position.copy(cur.t).addScaledVector(DIR, cur.d).addScaledVector(RIGHT, sway).addScaledVector(UPV, bob);
    const lift = (drag / H) * cur.d * 0.3;
    camera.position.addScaledVector(UPV, lift);
    camera.lookAt(cur.t.x + UPV.x * lift, cur.t.y + UPV.y * lift, cur.t.z + UPV.z * lift);
    camera.updateMatrixWorld();
  }
  function loop(ms) {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016), raw = ms - last;
    last = ms;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4.6);
    cur.t.lerp(goal.t, k);
    cur.d += (goal.d - cur.d) * k;
    place(ms / 1000);
    for (const h of hooks) h(dt, ms / 1000);
    renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls;
    stats.tris = renderer.info.render.triangles;
    frames++; spent += raw;
    if (spent > 1500) {
      stats.fps = Math.round((frames * 1000) / spent);
      if (stats.fps < 45 && ++slow >= 2 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; resize(); }
      stats.dpr = +renderer.getPixelRatio().toFixed(2);
      frames = 0; spent = 0;
    }
  }
  function run(on) {
    if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    else if (!on) running = false;
  }
  const v = new THREE.Vector3();
  function project(x, y, z) {
    v.set(x, y, z).project(camera);
    return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
  }
  function unit(x, y, z) {
    const d = camera.position.distanceTo(v.set(x, y, z));
    return H / 2 / (Math.tan((camera.fov * Math.PI) / 360) * d);
  }
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => run(!document.hidden));
  resize();
  return {
    renderer, scene, camera, reduce, stats, frame, project, unit, resize, run,
    focus: (r) => (rect = r),
    onTick: (f) => hooks.push(f), 
    onResize: (f) => { resized.push(f); f(); },
    get tall() { return tall; }, get stretch() { return 1 + 0.3 * tall; }, setDrag: (y) => (drag = y), settled: () => Math.abs(cur.d - goal.d) < 0.6 && cur.t.distanceTo(goal.t) < 0.5,
    render: () => renderer.render(scene, camera),
  };
}
