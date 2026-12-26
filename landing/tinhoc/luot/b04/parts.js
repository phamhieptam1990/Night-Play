/* Đồ chơi chung của kho bi (dùng cho cả trạm chơi lẫn cảnh sổ): hạt bi, đĩa lật 0/1, màn chữ, nút bấm, ống kính.
   Mọi lưới dựng sẵn từ đầu (cảnh sổ vẽ trên lớp 1, vật tạo muộn sẽ không hiện). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { built, panel, fit, round, tween, squash, ease } from "../core/kit-nha-may.js";
import { glow } from "../core/fx.js";

export const GOLD = "#ffcf5c", TEAL = "#5fe0c8", PINK = "#ff6f9c", BLUE = "#6fb4ff", INK = "#2a1030";
export const bin = (n, w = 0) => n.toString(2).padStart(w, "0");

/* n viên bi chung một lưới: set(i, x, y, z, cỡ), hide(i) */
export function beads(group, mat, n, r, color) {
  const b = new Builder();
  b.ball(0, 0, 0, r, color, { seg: 14, seg2: 10, glow: 0.25 });
  b.ball(-r * 0.32, r * 0.36, r * 0.78, r * 0.2, "#ffffff", { seg: 8, seg2: 6, glow: 1 });
  const src = b.mesh(mat), mesh = new THREE.InstancedMesh(src.geometry, mat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const at = Array.from({ length: n }, () => ({ x: 0, y: -20, z: 0, k: 0, job: 0 }));
  mesh.frustumCulled = false;
  group.add(mesh);
  function put(i) {
    const o = at[i];
    m.compose(p.set(o.x, o.y, o.z), q, s.setScalar(Math.max(0.0001, o.k)));
    mesh.setMatrixAt(i, m);
    mesh.instanceMatrix.needsUpdate = true;
  }
  const api = {
    mesh, at,
    set(i, x, y, z, k = 1) { const o = at[i]; o.job++; o.x = x; o.y = y; o.z = z; o.k = k; put(i); },
    hide(i) { at[i].job++; at[i].k = 0; put(i); },
    /* bay vòng cung tới chỗ mới; lệnh sau đè lệnh trước */
    to(i, x, y, z, { ms = 460, up = 0.5, delay = 0, k = 1, done } = {}) {
      const o = at[i], job = ++o.job;
      const go = () => {
        if (o.job !== job) return;
        const a = { x: o.x, y: o.y, z: o.z, k: o.k };
        tween(ms, (e, raw) => {
          if (o.job !== job) return;
          o.x = a.x + (x - a.x) * e;
          o.y = a.y + (y - a.y) * e + Math.sin(Math.PI * raw) * up;
          o.z = a.z + (z - a.z) * e;
          o.k = a.k + (k - a.k) * Math.min(1, e * 2);
          put(i);
        }, ease.io).then(() => o.job === job && done?.());
      };
      if (delay) tween(delay, () => {}).then(go);
      else go();
    },
  };
  for (let i = 0; i < n; i++) put(i);
  return api;
}

/* đĩa lật hai mặt: 0 tối, 1 vàng; nhãn giá trị đeo dưới đĩa */
export function disc(mat, weight, r = 0.46, { label = true } = {}) {
  const g = new THREE.Group(), coin = new THREE.Group();
  g.add(built(mat, (b) => b.torus(0, 0, 0, r + 0.04, 0.055, "#d9a35a", { seg: 30 })));
  coin.add(built(mat, (b) => b.cyl(0, 0, 0, r, r, 0.14, "#8d5a7a", { rx: Math.PI / 2, seg: 28 })));
  [0, 1].forEach((v) => {
    const face = panel(r * 1.82, r * 1.82, (c, W, H) => {
      c.beginPath(); c.arc(W / 2, H / 2, W * 0.48, 0, 7);
      c.fillStyle = v ? GOLD : "#3a1a44"; c.fill();
      fit(c, String(v), W / 2, H / 2 + H * 0.03, W * 0.7, H * 0.66, v ? INK : "#f4dcf0");
    });
    face.position.z = v ? -0.078 : 0.078;
    face.rotation.y = v ? Math.PI : 0;
    coin.add(face);
  });
  g.add(coin);
  const halo = glow(0xffd65a, r * 4, 0.55);
  halo.position.z = -0.2;
  halo.visible = false;
  g.add(halo);
  let tag = null;
  if (label) {
    tag = panel(r * 1.5, r * 0.72, (c, W, H) => { round(c, 0, 0, W, H, H / 2, "#fff0d6"); fit(c, String(weight), W / 2, H / 2 + 2, W * 0.86, H * 0.86, INK); });
    tag.position.set(0, -r - 0.36, 0.1);
    g.add(tag);
  }
  let v = 0;
  return {
    group: g, weight, r, tag,
    get v() { return v; },
    set(x, instant) {
      v = x ? 1 : 0;
      halo.visible = !!v;
      const from = coin.rotation.y, to = v * Math.PI;
      if (instant) coin.rotation.y = to;
      else tween(340, (k) => (coin.rotation.y = from + (to - from) * k));
    },
    bump() { squash(g, 0.2); },
  };
}

/* màn chữ: show([dòng...]) hoặc show([[chữ, màu], ...]) */
export function screen(w, h, bg = "#fff5e6") {
  const s = panel(w, h);
  s.show = (lines, o = {}) => {
    s.redraw((c, W, H) => {
      round(c, 0, 0, W, H, Math.min(W, H) * 0.2, o.bg || bg);
      const n = lines.length;
      lines.forEach((l, i) => {
        const [t, col] = Array.isArray(l) ? l : [l, INK];
        const big = o.big ?? 0;
        const hh = n === 1 ? H * 0.64 : i === big ? H * 0.46 : H * 0.3;
        const y = n === 1 ? H / 2 : i === 0 ? H * 0.32 : H * 0.74;
        fit(c, t, W / 2, y, W * 0.92, hh, col, 900, true);
      });
    });
  };
  s.pop = () => squash(s, 0.14);
  return s;
}

/* nút vòm bấm được: đế + nắp màu + chữ */
export function dome(mat, text, color, r = 0.55) {
  const g = new THREE.Group(), cap = new THREE.Group();
  g.add(built(mat, (b) => b.cyl(0, 0, 0, r * 1.12, r * 1.2, 0.2, "#e9d3b0", { seg: 26 })));
  cap.add(built(mat, (b) => b.cyl(0, 0.2, 0, r * 0.9, r * 0.98, 0.26, color, { seg: 26 })));
  const face = panel(r * 2.1, r * 0.9, (c, W, H) => { round(c, 0, 0, W, H, H / 2, INK); fit(c, text, W / 2, H / 2 + 2, W * 0.84, H * 0.64, "#fff"); });
  face.position.set(0, -0.14 - r * 0.38, r * 1.15);
  g.add(cap, face);
  return {
    group: g,
    down(on) { cap.position.y = on ? -0.1 : 0; },
    press() { tween(240, (k, raw) => (cap.position.y = -0.12 * Math.sin(Math.PI * raw))); },
  };
}

/* ống thuỷ tinh đựng bi */
let glass;
export function tube(r, h) {
  glass ||= new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18, 1, true), glass);
  m.renderOrder = 3;
  return m;
}
