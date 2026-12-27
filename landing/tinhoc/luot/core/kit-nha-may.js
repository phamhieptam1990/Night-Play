/* Đồ nghề 3D "nhà máy": chuyển động mượt, màn hình chữ, khối hàng, máy, bóng đổ. Dùng với core/stage + core/mat.
   Trang gọi setReduce(stage.reduce) một lần và tickTweens(dt) trong stage.onTick, nếu không tween đứng im. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";
import { dotTexture } from "./fx.js";

export const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

const tweens = new Set();
export let slow = 1;
export const setReduce = (r) => (slow = r ? 0.15 : 1);
export const ease = { out: (k) => 1 - (1 - k) ** 3, io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
export function tween(ms, fn, e = ease.io) {
  return new Promise((done) => {
    tweens.add({ t: 0, d: Math.max(0.016, (ms * slow) / 1000), fn, e, done });
  });
}
export function tickTweens(dt) {
  for (const w of tweens) {
    w.t += dt;
    const k = Math.min(1, w.t / w.d);
    w.fn(w.e(k), k);
    if (k >= 1) { tweens.delete(w); w.done(); }
  }
}
/* số chuyển động đang chạy (robot kiểm thử dùng để biết lúc nào xong) */
export const busy = () => tweens.size;
export const wait = (ms) => tween(ms, () => {});
/* bay vòng cung tới đích */
export function fly(o, to, ms = 520, up = 1.1) {
  const a = o.position.clone(), b = new THREE.Vector3(...to);
  return tween(ms, (k, raw) => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(Math.PI * raw) * up; });
}
/* nảy lún: bóp rồi bung */
export function squash(o, amt = 0.22, ms = 420) {
  const b = o.userData.scale || (o.userData.scale = o.scale.clone());
  return tween(ms, (k, raw) => {
    const s = Math.sin(raw * Math.PI * 3) * (1 - raw) * amt;
    o.scale.set(b.x * (1 + s * 0.7), b.y * (1 - s), b.z * (1 + s * 0.7));
  }, (k) => k);
}

/* tấm phẳng vẽ bằng canvas: draw(g, W, H) */
export function panel(w, h, draw, { px = 200, alpha = true } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = Math.round(w * px); c.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: alpha, depthWrite: !alpha }));
  mesh.renderOrder = 2;
  mesh.redraw = (d) => {
    g.clearRect(0, 0, c.width, c.height);
    d(g, c.width, c.height);
    tex.needsUpdate = true;
  };
  if (draw) mesh.redraw(draw);
  return mesh;
}
export function round(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
}
/* chữ tự co cho vừa ô */
export function fit(g, text, x, y, maxW, size, color = "#fff", weight = 900, mono = false) {
  const f = (s) => `${weight} ${s}px ${mono ? "ui-monospace, Menlo, monospace" : FONT}`;
  g.font = f(size);
  const k = Math.min(1, maxW / g.measureText(text).width);
  g.font = f(size * k);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, x, y);
}

export function icon(g, kind, cx, cy, s, color = "#fff") {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = s * 0.14;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  if (kind === "plus") { g.moveTo(-s / 2, 0); g.lineTo(s / 2, 0); g.moveTo(0, -s / 2); g.lineTo(0, s / 2); g.stroke(); }
  else if (kind === "aa") fit(g, "Aa", 0, 0, s * 1.4, s, color);
  else if (kind === "bulb") {
    g.arc(0, -s * 0.12, s * 0.32, 0.75 * Math.PI, 2.25 * Math.PI); g.lineTo(s * 0.13, s * 0.3); g.lineTo(-s * 0.13, s * 0.3); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.1, s * 0.46); g.lineTo(s * 0.1, s * 0.46); g.stroke();
  } else if (kind === "photo") {
    g.roundRect(-s / 2, -s * 0.38, s, s * 0.76, s * 0.1); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.38, s * 0.26); g.lineTo(-s * 0.08, -s * 0.08); g.lineTo(s * 0.1, s * 0.1); g.lineTo(s * 0.22, 0);
    g.lineTo(s * 0.38, s * 0.26); g.closePath(); g.fill();
    g.beginPath(); g.arc(s * 0.18, -s * 0.16, s * 0.08, 0, 7); g.fill();
  } else if (kind === "bell") {
    g.moveTo(-s * 0.4, s * 0.24); g.quadraticCurveTo(-s * 0.26, s * 0.1, -s * 0.26, -s * 0.1); g.arc(0, -s * 0.1, s * 0.26, Math.PI, 0);
    g.quadraticCurveTo(s * 0.26, s * 0.1, s * 0.4, s * 0.24); g.closePath(); g.fill();
    g.beginPath(); g.arc(0, s * 0.36, s * 0.09, 0, 7); g.fill();
  } else if (kind === "face") {
    g.arc(-s * 0.18, -s * 0.1, s * 0.07, 0, 7); g.arc(s * 0.18, -s * 0.1, s * 0.07, 0, 7); g.fill();
    g.beginPath(); g.arc(0, s * 0.06, s * 0.24, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  }
  g.restore();
}

let blobMat;
export function blob(w, d = w, o = 0.4) {
  blobMat ||= new THREE.MeshBasicMaterial({ map: dotTexture(), color: 0x02141a, transparent: true, depthWrite: false, opacity: o });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.3, d * 1.3), blobMat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}
export const built = (mat, fn) => { const b = new Builder(); fn(b); return b.mesh(mat); };

/* khối hàng: hộp bo góc, mặt trước vẽ chữ hoặc hình */
export function crate(mat, { w = 0.8, h = 0.8, d = 0.55, color = "#fff1cf", draw }) {
  const g = new THREE.Group();
  g.add(built(mat, (b) => b.box(0, 0, 0, w, h, d, color, { r: Math.min(w, h) * 0.18 })));
  const face = panel(w * 0.92, h * 0.92, draw, { px: 220 });
  face.position.z = d / 2 + 0.006;
  g.add(face);
  g.userData.face = face;
  return g;
}
export const textCrate = (mat, text, o = {}) => crate(mat, { ...o, draw: (g, W, H) => fit(g, text, W / 2, H / 2 + H * 0.02, W * 0.88, H * 0.66, o.ink || "#123a43") });

/* đúng hai dòng: phép tính ngắt trước dấu =, câu chữ ngắt ở dấu cách gần giữa nhất */
function halves(text) {
  let at = text.indexOf(" = ");
  if (at < 0) for (let i = 0; i < text.length; i++) if (text[i] === " " && (at < 0 || Math.abs(i - text.length / 2) < Math.abs(at - text.length / 2))) at = i;
  return [text.slice(0, at), text.slice(at + 1)];
}
/* máy: thân, phễu, ống khói, chân; mặt trước có hình (ico = tên trong icon() hoặc hàm vẽ riêng (g, cx, cy, s, color)),
   trên đỉnh có màn hình kết quả */
export function machine(mat, { color, ico, w = 1.7, h = 1.45, screen = true, sw = w * 1.02, sh = 0.62 }) {
  const g = new THREE.Group(), body = new THREE.Group();
  body.add(built(mat, (b) => {
    b.box(0, h / 2 + 0.1, 0, w, h, 1.0, color, { r: 0.24 });
    for (const x of [-w * 0.34, w * 0.34]) b.cyl(x, 0.07, 0.2, 0.13, 0.17, 0.14, "#1d3a42");
    b.cyl(0, h + 0.24, 0, w * 0.34, w * 0.2, 0.3, "#e9f4f2", { seg: 18 });
    b.torus(0, h + 0.4, 0, w * 0.34, 0.05, "#c5dbd8", { rx: Math.PI / 2 });
    b.cyl(w * 0.4, h + 0.3, -0.25, 0.09, 0.09, 0.45, "#31535c");
    b.ball(-w * 0.4, h - 0.08, 0.5, 0.06, "#fff3a8", { glow: 1 });
    b.box(0, h * 0.48 + 0.1, 0.49, w * (screen ? 0.76 : 0.9), h * (screen ? 0.7 : 0.82), 0.06, "#12353d", { r: 0.16 });
  }));
  /* máy không có màn trên đỉnh thì mặt trước vừa là hình máy, vừa là màn hình */
  const mark = (c, W, H) => (typeof ico === "function" ? ico : (g, x, y, s, k) => icon(g, ico, x, y, s, k))(c, W / 2, H / 2, H * 0.7, color);
  const front = panel(screen ? w * 0.7 : w * 0.88, h * (screen ? 0.64 : 0.8), mark);
  front.position.set(0, h * 0.48 + 0.1, 0.53);
  body.add(front);
  g.add(body);
  const shade = blob(w, 1.1);
  shade.position.y = 0.012;
  g.add(shade);
  let scr = null;
  if (screen) {
    scr = panel(sw, sh);
    scr.position.set(0, h + 0.64 + sh / 2, 0);
    g.add(scr);
    scr.visible = false;
  }
  const api = {
    group: g, body, front, screen: scr, mouth: [0, h + 0.5, 0], w, h,
    print(text, bg = "#f4fffc", ink = "#0d3138", draw) {
      const to = scr || front;
      to.visible = true;
      to.redraw((c, W, H) => {
        round(c, 0, 0, W, H, H * 0.24, bg);
        let two = null;
        if (!scr && text.includes(" → ")) two = text.split(" → ").map((t, i) => (i ? "→ " + t : t));
        else if (!scr && text.length > 6 && text.includes(" ")) two = halves(text);
        if (draw) draw(c, W, H);
        else if (two) two.forEach((t, i) => fit(c, t, W / 2, H * (0.28 + i * 0.41), W * 0.94, H * 0.43, ink));
        else if (!scr) fit(c, text, W / 2, H / 2, W * 0.92, H * 0.62, ink);
        else fit(c, text, W / 2, H / 2, W * 0.9, H * 0.56, ink, 900, true);
      });
      squash(to, 0.18);
    },
    clear() { if (scr) scr.visible = false; else front.redraw(mark); },
    shake(bad) {
      tween(520, (k, raw) => { body.rotation.z = Math.sin(raw * 30) * (1 - raw) * (bad ? 0.09 : 0.02); }, (k) => k);
      squash(body, bad ? 0.1 : 0.16);
    },
  };
  return api;
}

/* khói hoặc tia lấp lánh */
export function puffs(parent, color, n = 26) {
  const pos = new Float32Array(n * 3), vel = [], geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: dotTexture(), color, size: 0.3, transparent: true, depthWrite: false, opacity: 0 });
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  parent.add(pts);
  return (x, y, z, c) => {
    if (c) m.color.set(c);
    for (let i = 0; i < n; i++) {
      pos.set([x, y, z], i * 3);
      vel[i] = [(Math.random() - 0.5) * 2.2, Math.random() * 1.8, (Math.random() - 0.3) * 1.2];
    }
    tween(700, (k, raw) => {
      for (let i = 0; i < n; i++) {
        pos[i * 3] = x + vel[i][0] * raw * 0.8; pos[i * 3 + 1] = y + vel[i][1] * raw - raw * raw * 0.9; pos[i * 3 + 2] = z + vel[i][2] * raw * 0.5;
      }
      geo.attributes.position.needsUpdate = true;
      m.opacity = 1 - raw;
    }, (k) => k);
  };
}
