/* Ba kiểu quét trên một chiếc máy: vùng nguy cơ cao, mọi ổ đĩa, thư mục em chọn. Virus nấp trong USB, quét trúng mới lộ. */
import { texture, plate, rr, write } from "../d3/kit.js";
import { virusBall } from "../d3/things.js";
import { room, sfx } from "./world.js";

/* [nhãn, x, y, rộng, cao] trên màn 560x900 */
const AREAS = [
  ["Tải về", 30, 130, 240, 150], ["Khởi động", 290, 130, 240, 150],
  ["Ổ C", 30, 380, 160, 160], ["Ổ D", 200, 380, 160, 160], ["Ảnh", 370, 380, 160, 160],
  ["USB BaiNhom", 30, 640, 300, 170], ["Nhạc", 350, 640, 180, 170],
];
const HOT = { quick: [0, 1], full: [0, 1, 2, 3, 4, 5, 6], custom: [5] };
const COLOR = { quick: "#ffc83d", full: "#35e8c0", custom: "#8fd0ff" };
function draw(g, w, h, mode, k) {
  rr(g, 0, 0, w, h, 40, "#1c1650");
  write(g, "NƠI NGUY CƠ CAO", w / 2, 90, 38, "#cfd4ff");
  write(g, "CÁC Ổ ĐĨA", w / 2, 340, 38, "#cfd4ff");
  write(g, "THƯ MỤC TỰ CHỌN", w / 2, 600, 38, "#cfd4ff");
  const hot = HOT[mode] || [], n = Math.ceil(k * hot.length);
  AREAS.forEach(([name, x, y, aw, ah], i) => {
    const at = hot.indexOf(i), lit = at >= 0 && at < n;
    if (lit) { g.shadowColor = COLOR[mode]; g.shadowBlur = 36; }
    rr(g, x, y, aw, ah, 24, lit ? COLOR[mode] : "#3a3285");
    g.shadowBlur = 0;
    write(g, name, x + aw / 2, y + ah / 2, 40, lit ? "#141038" : "#eef0ff", 900, aw - 14);
  });
  const foot = { quick: "nhanh, chỗ hay dính", full: "mọi ổ, có thể hơn 1 giờ", custom: "đúng chỗ em chọn" }[mode];
  if (foot) write(g, foot, w / 2, 862, 40, "#fff3c4", 900, w - 30);
}
function device(ctx) {
  const tint = room(ctx), b = ctx.b;
  b.box(0, 2.95, 0.1, 3.4, 5.3, 0.22, "#c3c9e6", { r: 0.1, glow: 0.1 });
  b.box(0, 0.16, 0.2, 3.6, 0.2, 1.0, "#8f9ad0", { r: 0.08 });
  const tex = texture(560, 900, (g, w, h) => draw(g, w, h, "", 0));
  plate(ctx.group, 3.14, 5.04, tex, 0, 2.95, 0.23);
  const bug = virusBall(ctx.group, ctx.mat, 1.15);
  bug.position.set(-1.46, 0.36, 0.6);
  let mode = "", k = 0, want = 0, step = -1, speed = 1, after = null;
  const paint = () => tex.userData.redraw((g, w, h) => draw(g, w, h, mode, k));
  ctx.tick((dt, t) => {
    bug.rotation.z = Math.sin(t * 3) * 0.2;
    if (!want || k >= 1) return;
    k = Math.min(1, k + dt * speed);
    const s = Math.ceil(k * HOT[mode].length);
    if (s !== step) { step = s; paint(); }
    if (k >= 1) after?.();
  });
  return {
    box: [-1.75, 0.15, 0, 1.75, 5.65, 0.8], view: { yaw: -0.08, pitch: 0.2 },
    scan(m, instant, done) {
      mode = m; k = 0; step = -1; want = m ? 1 : 0; after = null;
      speed = m === "full" ? 0.42 : 1.1;
      const finds = m === "full" || m === "custom";
      bug.visible = false;
      tint(m ? (finds ? "good" : "more") : "idle");
      const end = () => { bug.visible = finds; if (finds) sfx.found(ctx); done?.(); };
      if (instant || ctx.reduce) { k = 1; paint(); bug.visible = finds; done?.(); return; }
      paint();
      if (m) { sfx.sweep(ctx, m === "full"); after = end; }
    },
  };
}
export function scanScene(ctx) {
  const d = device(ctx);
  return { box: d.box, view: d.view, set: (id, o = {}) => d.scan(id || "quick", o.instant && !id) };
}
export function quizScan(ctx) {
  const d = device(ctx);
  return { box: d.box, view: d.view, set: () => d.scan("", true), run: (done) => d.scan("full", false, done) };
}
