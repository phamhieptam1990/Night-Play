/* Phòng (hoặc sân) bao quanh cảnh bài: sàn, tường, cửa sổ, đồ trang trí; cùng màu phòng trong căn nhà. Sáng là ban ngày, tối là buổi tối có đèn.
   Cửa sổ và tranh được đặt theo vị trí TRÊN MÀN HÌNH rồi chiếu lên tường, nên cỡ màn nào cũng thấy. */
import { THREE, shape, group, panel, isDark } from "./world.js";

export const FLOOR = -0.75;
const LOOK = {
  1: { wall: ["#ffe3a3", "#7d5f74"], floor: ["#cf9466", "#6e4a42"], line: ["#bd8258", "#5f3f39"], rug: ["#8fd3c8", "#3d6f78"] },
  2: { wall: ["#ffd2e3", "#76536f"], floor: ["#c99a72", "#6a4944"], line: ["#b78862", "#5c3e3b"], rug: ["#a9c4ff", "#4a5590"] },
};
const YARD = { floor: ["#9fd877", "#33604f"], line: ["#8cc966", "#2c5445"], fence: ["#fff3df", "#8b83a8"] };

const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
function windowArt(dark) {
  return (g, W, H) => {
    g.fillStyle = dark ? "#c9a06a" : "#ffffff"; g.beginPath(); g.roundRect(0, 0, W, H, W * 0.08); g.fill();
    const p = W * 0.07;
    g.fillStyle = dark ? "#1b2157" : "#8fd6ff"; g.beginPath(); g.roundRect(p, p, W - p * 2, H - p * 2, W * 0.04); g.fill();
    if (dark) {
      oval(g, W * 0.68, H * 0.3, W * 0.12, W * 0.12, "#ffe9a8"); oval(g, W * 0.73, H * 0.27, W * 0.1, W * 0.1, "#1b2157");
      for (const [x, y] of [[0.22, 0.24], [0.4, 0.45], [0.3, 0.66], [0.78, 0.58], [0.55, 0.18]]) oval(g, W * x, H * y, W * 0.016, W * 0.016, "#fff");
    } else {
      oval(g, W * 0.72, H * 0.28, W * 0.11, W * 0.11, "#ffd23f");
      for (const [x, y, r] of [[0.26, 0.36, 0.09], [0.37, 0.32, 0.12], [0.48, 0.37, 0.08]]) oval(g, W * x, H * y, W * r, W * r * 0.8, "#fff");
      oval(g, W * 0.22, H * 0.93, W * 0.3, H * 0.18, "#6fcb6a"); oval(g, W * 0.72, H * 0.97, W * 0.4, H * 0.2, "#57b95c");
    }
    g.fillStyle = dark ? "#c9a06a" : "#ffffff"; g.fillRect(W * 0.48, p, W * 0.04, H - p * 2); g.fillRect(p, H * 0.52, W - p * 2, H * 0.035);
  };
}
function shelfArt(topic, dark) {
  return (g, W, H) => {
    const wood = dark ? "#b98457" : "#c88a52", c = ["#ff6f7f", "#4cb2fa", "#3ec46d", "#a98bff", "#ffb13d"];
    g.fillStyle = wood; g.beginPath(); g.roundRect(0, H * 0.82, W, H * 0.09, W * 0.02); g.fill();
    if (topic === 2) {
      for (let i = 0; i < 3; i++) {
        g.fillStyle = "#fff"; g.fillRect(W * (0.05 + i * 0.33), H * 0.18, W * 0.26, H * 0.46);
        oval(g, W * (0.18 + i * 0.33), H * 0.4, W * 0.08, W * 0.08, c[i]);
      }
      return;
    }
    for (let i = 0; i < 5; i++) { g.fillStyle = c[i]; g.fillRect(W * (0.05 + i * 0.11), H * (0.3 + (i % 3) * 0.06), W * 0.09, H * (0.52 - (i % 3) * 0.06)); }
    oval(g, W * 0.8, H * 0.56, W * 0.13, H * 0.2, "#4fbf72"); oval(g, W * 0.73, H * 0.62, W * 0.09, H * 0.14, "#3aa862");
    g.fillStyle = "#e8765a"; g.fillRect(W * 0.71, H * 0.68, W * 0.19, H * 0.14);
  };
}
const glowArt = (g, W) => {
  const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  r.addColorStop(0, "rgba(255,200,110,.6)"); r.addColorStop(1, "rgba(255,200,110,0)");
  g.fillStyle = r; g.fillRect(0, 0, W, W);
};

/* opts: { san: ngoài sân, trong: không treo cửa sổ (cảnh tự có cửa sổ) } */
export function makeBackdrop(world, box, topic, opts = {}) {
  const dark = isDark(), k = dark ? 1 : 0, L = LOOK[topic] || LOOK[1];
  const zw = box[2] - 0.35, cx = (box[0] + box[3]) / 2, cz = (box[2] + box[5]) / 2;
  const root = new THREE.Group();
  const look = opts.san ? YARD : L;
  root.add(shape((b) => {
    b.box(0, FLOOR - 0.1, zw + 20, 70, 0.2, 40, look.floor[k], { r: 0.02 });
    for (let z = zw + 0.9; z < zw + 14; z += opts.san ? 1.6 : 0.9) b.box(0, FLOOR + 0.004, z, 70, 0.008, opts.san ? 0.5 : 0.035, look.line[k], { r: 0.003 });
    if (opts.san) {
      for (let x = -14; x <= 14; x += 0.62) b.box(x, FLOOR + 0.5, zw, 0.26, 1.0, 0.1, YARD.fence[k], { r: 0.08 });
      b.box(0, FLOOR + 0.66, zw - 0.06, 30, 0.14, 0.06, YARD.fence[k], { r: 0.02 });
      for (const x of [box[0] - 0.2, box[3] + 0.2]) for (const [dx, r] of [[0, 0.55], [0.55, 0.4], [-0.5, 0.36]]) b.ball(x + dx, FLOOR + r * 0.6, zw + 0.35, r, dark ? "#3f7a58" : "#5cbf63");
    } else {
      b.box(0, FLOOR + 15, zw - 0.1, 70, 30, 0.2, L.wall[k], { r: 0.02 });
      b.box(0, FLOOR + 0.1, zw + 0.02, 70, 0.2, 0.06, dark ? "#a98e8a" : "#fff6e6", { r: 0.01 });
      const w = (box[3] - box[0]) * 0.55;
      b.cyl(cx, FLOOR + 0.012, cz + 0.3, w, w, 0.02, L.rug[k], { kz: Math.min(1.1, (box[5] - box[2]) / (box[3] - box[0]) * 1.1), seg: 40 });
    }
  }));
  if (!opts.san && !opts.trong) hang(world, root, zw, topic, dark);
  return root;
}
/* treo cửa sổ (trái) và kệ (phải) vào đúng chỗ trống trên màn */
function hang(world, root, zw, topic, dark) {
  const L = world.layout(), foot = world.stage.project(0, FLOOR, zw)[1];
  const short = L.H < 500, size = Math.min(L.port ? L.W * 0.27 : L.H * 0.26, 210);
  const y = short ? 128 : L.port ? L.rect.y + size * 0.42 : Math.max(150, L.H * 0.27);
  const put = (sx, sy, w, h, draw, z, alpha) => {
    const p = world.onWall(sx, sy, zw + z);
    if (!p) return;
    const u = 1 / world.stage.unit(p.x, p.y, p.z);
    const m = panel(1, h / w, draw, { px: 220, alpha });
    m.scale.setScalar(w * u);
    m.position.copy(p);
    root.add(m);
  };
  const s = Math.min(size, Math.max(60, (foot - 84) * 0.8)), sy = Math.min(y, foot - s * 0.55 - 4);
  if (foot < 130) return;
  const lx = L.port ? L.W * 0.2 : short ? L.bit.x + 8 : L.bit.x + L.W * 0.02;
  if (dark) put(L.W * 0.5, sy, L.W * 0.7, L.W * 0.7, glowArt, 0.03, true);
  put(lx, sy, s, s, windowArt(dark), 0.05, true);
  put(L.port ? L.W * 0.78 : L.W - (short ? 62 : L.W * 0.09), short ? 134 : sy + s * 0.05, s * (short ? 0.85 : 1.05), s * 0.75, shelfArt(topic, dark), 0.05, true);
}
