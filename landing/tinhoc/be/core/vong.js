/* Vòng lặp: chiếc vòng tròn ôm lấy lệnh, nút trừ, con số, nút cộng và nút chạy. Số vòng nhớ trong ctx.mem (còn khi xoay máy). */
import { shape, group } from "./world.js";
import { key3d, playArt, textArt } from "./nut3d.js";

export const LEAN = 0.22;
const SO = ["mot", "hai", "ba", "bon", "nam"];
export const count = (i) => SO[i];

/* vòng tròn có mũi tên chỉ chiều quay, gốc ở tâm; rộng gấp wide lần khi ôm nhiều lệnh */
export function ring(r = 0.66, wide = 1) {
  const spin = group(shape((b) => {
    b.torus(0, 0, 0, r, 0.065, "#9b7bff", { seg: 56, glow: 0.35 });
    for (const s of [-1, 1]) b.cone(s * r, 0, 0, 0.16, 0.24, "#9b7bff", { rz: s > 0 ? Math.PI : 0, glow: 0.35 });
  }));
  const g = group(spin);
  g.scale.x = wide;
  g.userData.spin = spin;
  return g;
}

/* bảng điều khiển: o = { x, y (hàng nút), name (khoá nhớ số), start, onPlay(n) }. Trả { n, show(số), busy } */
export function dial(ctx, o) {
  const st = ctx.mem(o.name, () => ({ n: o.start || 1 }));
  const { x = 0, y = 0, z = 0 } = o;
  const put = (w, c, draw, dx) => ctx.add(key3d(w, 0.8, c, draw, LEAN), x + dx, y, z);
  const minus = put(0.78, "#ff9f43", textArt("−", 0.95), -1.33);
  const num = put(0.78, "#9b7bff", textArt(String(st.n), 0.78), -0.45);
  const plus = put(0.78, "#3ec46d", textArt("+", 0.95), 0.43);
  const go = put(0.96, "#27b35a", playArt, 1.42);
  let running = false;
  const show = (n) => num.userData.paint(textArt(String(n), 0.78));
  const change = (d, key) => {
    ctx.squash(key, 0.2);
    if (running) return;
    const n = Math.max(1, Math.min(5, st.n + d));
    ctx.sfx.clack(true);
    if (n === st.n) return;
    st.n = n;
    show(n);
    ctx.say(SO[n - 1]);
  };
  const add = (k, obj, w, label, tap) => ctx.touch.add({ key: k, obj, r: w / 2, box: [w, 0.78], label, bob: false, tap });
  add("tru", minus, 0.78, "Bớt một lần", () => change(-1, minus));
  add("so", num, 0.78, "Số lần lặp", () => { ctx.squash(num, 0.2); ctx.say(SO[st.n - 1]); });
  add("cong", plus, 0.78, "Thêm một lần", () => change(1, plus));
  add("chay", go, 0.96, "Chạy", async () => {
    ctx.squash(go, 0.2);
    if (running) return;
    running = true;
    ctx.sfx.power();
    await o.onPlay(st.n);
    if (!ctx.alive()) return;
    running = false;
    show(st.n);
  });
  return { get n() { return st.n; }, show, get busy() { return running; } };
}
