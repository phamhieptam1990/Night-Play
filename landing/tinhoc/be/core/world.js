/* Thế giới lớp 1: sân khấu 3D (luot/core/stage), chất liệu ban ngày, chia màn thành vùng cảnh và chỗ đứng của Bit. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createStage } from "../../luot/core/stage.js";
import { nightMaterial } from "../../luot/core/mat.js";
import { setReduce, tickTweens, built, panel, blob } from "../../luot/core/kit-nha-may.js";

export { THREE, built, panel, blob };

export function isDark() {
  let t = null;
  try { t = localStorage.getItem("theme"); } catch (e) {}
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}
document.documentElement.dataset.theme = isDark() ? "dark" : "light";

/* màu bóng mờ "chỗ đặt vào": đậm trên nền sáng, trắng trên nền tối */
export const ghostColor = () => (isDark() ? "#ffffff" : "#3d4d86");
let MAT;
export function dayMat() {
  if (MAT) return MAT;
  MAT = nightMaterial();
  const d = isDark();
  MAT.uniforms.uAmb.value.setRGB(...(d ? [0.66, 0.66, 0.82] : [0.8, 0.79, 0.8]));
  MAT.uniforms.uSun.value.setRGB(...(d ? [0.4, 0.34, 0.3] : [0.46, 0.42, 0.32]));
  return MAT;
}
/* khối gộp một lưới: shape(b => b.box(...)) */
export const shape = (fn) => built(dayMat(), fn);
export function group(...kids) { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; }
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }

export function createWorld(canvas) {
  const stage = createStage(canvas);
  setReduce(stage.reduce);
  stage.scene.add(stage.camera);
  const size = () => [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight];
  let box = [-2, 0, -2, 2, 2, 2], view = { yaw: 0, pitch: 0.45, lift: 0 }, mode = "lesson";
  const listeners = [];

  /* vùng cảnh và chỗ Bit theo cỡ màn; dọc: Bit góc dưới trái; ngang: Bit cột trái */
  function layout() {
    const [W, H] = size(), port = H > W * 1.05;
    const short = H < 500;
    let rect, bit, start;
    if (mode === "intro") {
      const s = port ? Math.min(W * 0.52, H * (H < 700 ? 0.23 : 0.27)) : Math.min(H * 0.62, W * 0.34);
      rect = port ? { x: 0, y: H * 0.2, w: W, h: Math.max(90, H - s - 165 - H * 0.2) } : { x: W * 0.5, y: H * 0.2, w: W * 0.46, h: H * 0.42 };
      bit = { x: port ? W * 0.5 : W * 0.27, y: port ? H - 14 : H - 18, s };
      start = port ? { x: W / 2, y: H - s - 80 } : { x: W * 0.73, y: H * 0.8 };
    } else if (mode === "finish") {
      rect = port ? { x: 0, y: H * 0.2, w: W, h: H * 0.29 } : { x: W * 0.52, y: H * 0.22, w: W * 0.46, h: H * 0.56 };
      const s = port ? Math.min(W * 0.6, H * 0.31) : Math.min(H * 0.66, W * 0.38);
      bit = { x: port ? W * 0.5 : W * 0.27, y: port ? H - 118 : H - 18, s };
    } else if (port) {
      const bh = Math.max(104, Math.min(H * 0.17, W * 0.36, 220));
      /* cỡ chữ lớn thì chữ dẫn xuống hai dòng: nhường thêm chỗ phía trên */
      const big = parseFloat(getComputedStyle(document.documentElement).fontSize) > 19 && W < 600;
      const top = Math.max(128, Math.min(150, H * 0.17)) + (big ? 34 : 0) + (big && mode === "house" ? 44 : 0);
      rect = { x: 0, y: top, w: W, h: H - top - bh - 12 };
      bit = { x: Math.max(bh * 0.56, W * 0.19), y: H - 8, s: bh };
    } else if (short) {
      /* điện thoại nằm ngang: cảnh ăn gần hết chiều cao, Bit đứng cột trái hẹp */
      const bw = Math.max(140, Math.min(W * 0.19, H * 0.42));
      rect = { x: bw, y: 50, w: W - bw - 92, h: H - 62 };
      bit = { x: bw * 0.54, y: H - 10, s: Math.min(bw * 0.9, H * 0.43) };
    } else {
      const bw = Math.max(150, Math.min(W * 0.23, H * 0.46, 330));
      const top = Math.max(120, H * 0.17);
      rect = { x: bw, y: top, w: W - bw - 116, h: H - top - 64 };
      bit = { x: bw * 0.52, y: H - 40, s: Math.min(bw * 0.95, H * 0.5) };
    }
    return { W, H, port, short, rect, bit, start };
  }
  function frame(snap) {
    const L = layout(), r = document.documentElement.style;
    r.setProperty("--cap-t", (L.port ? Math.max(82, Math.min(96, L.rect.y - 46)) : 16) + "px");
    r.setProperty("--cap-l", (L.port ? 10 : 90) + "px");
    r.setProperty("--cap-r", (L.port ? 10 : 160) + "px");
    stage.focus(L.rect);
    const tall = Math.max(0, Math.min(1, (L.rect.h / L.rect.w - 0.9) / 0.6));
    stage.frame(box, snap, 0, L.short ? 0.9 : 1, { yaw: view.yaw, pitch: view.pitch + tall * (view.lift ?? 0.2), lift: 0 });
  }
  let raf = 0;
  addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { frame(true); listeners.forEach((f) => f()); }); });
  stage.onTick((dt) => tickTweens(dt));
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), n = new THREE.Vector3();
  return {
    stage, scene: stage.scene, camera: stage.camera, reduce: stage.reduce, layout,
    frame(b, v, snap) { box = b || box; view = v || view; frame(snap); },
    setMode(m) { mode = m; },
    onLayout: (f) => listeners.push(f),
    /* điểm trên bức tường z = zw nhìn thấy ở toạ độ màn (px, py) */
    onWall(px, py, zw) {
      const [W, H] = size();
      ndc.set((px / W) * 2 - 1, -(py / H) * 2 + 1);
      ray.setFromCamera(ndc, stage.camera);
      return ray.ray.intersectPlane(plane.set(n.set(0, 0, 1), -zw), new THREE.Vector3());
    },
    /* điểm dưới ngón tay, trên mặt phẳng đi qua "through" và quay mặt về máy ảnh */
    under(px, py, through) {
      const [W, H] = size();
      stage.camera.getWorldDirection(n);
      plane.setFromNormalAndCoplanarPoint(n, through);
      ndc.set((px / W) * 2 - 1, -(py / H) * 2 + 1);
      ray.setFromCamera(ndc, stage.camera);
      return ray.ray.intersectPlane(plane, new THREE.Vector3());
    },
  };
}
export function disposeTree(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    if (o.material && o.material !== MAT) { o.material.map?.dispose(); o.material.dispose?.(); }
  });
  root.removeFromParent();
}
