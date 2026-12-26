/* Bảng hiện lớn trong vườn: chữ vẽ lên canvas dán trên tấm bảng có cọc. Trạng thái có cả dấu (✓ ✕ ?) chứ không chỉ màu. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh } from "../b19/world.js";

const FONT = "ui-monospace, 'SF Mono', Menlo, monospace", ROUND = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
const TONE = {
  plain: ["#0f2b3a", "#9fe8ff", "#ffffff", ""], good: ["#0d3b2a", "#8dffbe", "#ffffff", "✓ "], bad: ["#5a0f26", "#ffc2d0", "#ffffff", "✕ "],
  ask: ["#3a2462", "#ffe08a", "#ffffff", "? "], note: ["#fff6dd", "#7a2f00", "#241200", ""],
};

/* o: { w, y (đáy bảng), z }. set({ head, lines, tone }) ; fit(cao) đổi chiều cao bảng, trả đỉnh bảng */
export function makeBoard(parent, mat, o = {}) {
  const w = o.w || 3.2, z = o.z ?? -0.95;
  let y = o.y ?? 0.72, h = o.h || 1.35, last = { lines: [] };
  const g = new THREE.Group();
  parent.add(g);
  const posts = mesh(mat, (b) => {
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) b.cyl(x, 0.5, 0, 0.06, 0.08, 1, "#8a5238", { seg: 8 });
  });
  const frame = mesh(mat, (b) => {
    b.box(0, 0, -0.04, w + 0.14, 1.14, 0.08, "#39b6a8", { r: 0.04, glow: 0.3 });
  });
  g.add(posts, frame);
  const cv = document.createElement("canvas"), q = cv.getContext("2d");
  let tex = null;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true }));
  g.add(face);
  function paint() {
    const [bg, head, ink, mark] = TONE[last.tone || "plain"];
    q.clearRect(0, 0, cv.width, cv.height);
    q.fillStyle = bg;
    q.beginPath();
    q.roundRect ? q.roundRect(0, 0, cv.width, cv.height, 36) : q.rect(0, 0, cv.width, cv.height);
    q.fill();
    q.textAlign = "center";
    q.textBaseline = "middle";
    const rows = [];
    if (last.head) rows.push({ t: mark + last.head, size: 66, color: head, font: ROUND });
    for (const l of last.lines) rows.push({ t: String(l), size: last.big || 92, color: ink, font: FONT });
    const total = rows.reduce((a, r) => a + r.size * 1.3, 0), k = Math.min(1, (cv.height - 30) / total);
    let at = (cv.height - total * k) / 2;
    for (const r of rows) {
      let size = r.size * k;
      q.font = `800 ${size}px ${r.font}`;
      const wide = q.measureText(r.t).width;
      if (wide > cv.width - 60) size *= (cv.width - 60) / wide;
      q.font = `800 ${size}px ${r.font}`;
      q.fillStyle = r.color;
      q.fillText(r.t, cv.width / 2, at + (r.size * 1.3 * k) / 2);
      at += r.size * 1.3 * k;
    }
    tex.needsUpdate = true;
  }
  function place() {
    cv.width = 1024;
    cv.height = Math.round((1024 * h) / w);
    tex?.dispose();
    tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    face.material.map = tex;
    face.material.needsUpdate = true;
    face.scale.set(w, h, 1);
    face.position.set(0, y + h / 2, z + 0.012);
    frame.position.set(0, y + h / 2, z);
    frame.scale.y = (h + 0.14) / 1.14;
    posts.position.set(0, -0.32, z - 0.08);
    posts.scale.y = y + 0.42;
    paint();
  }
  place();
  const api = {
    group: g, z,
    get top() { return y + h + 0.1; },
    get text() { return [last.head || "", ...last.lines].join(" | "); },
    set(v) { last = { lines: [], ...v }; face.layers.mask = g.layers.mask; paint(); return api; },
    size(nh, ny = y) {
      if (Math.abs(nh - h) < 0.03 && Math.abs(ny - y) < 0.03) return api;
      h = nh; y = ny;
      place();
      return api;
    },
  };
  return api;
}
