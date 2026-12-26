/* Trạm 4: đổi độ phân giải, ảnh đặt trên cân: nhiều điểm thì mịn mà nặng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, tween } from "../core/kit-nha-may.js";
import { dome, screen } from "../b04/parts.js";
import { pixels, drawGrid, bytes } from "./cat.js";

export const SIZES = [[8, 6], [16, 12], [32, 24], [64, 48], [128, 96]];
const PW = 3.6, PH = 2.7;

export function station4(ctx) {
  const { mat, group, snd, say } = ctx;
  const load = new THREE.Group();
  load.add(built(mat, (b) => {
    b.box(0, 0, -0.12, PW + 0.26, PH + 0.26, 0.2, "#d9a35a", { r: 0.08 });
    b.box(0, -PH / 2 - 0.24, 0.1, PW + 0.6, 0.18, 0.8, "#e9d3b0", { r: 0.07 });
  }));
  const photo = panel(PW, PH, null, { px: 200, alpha: false });
  load.add(photo);
  group.add(load);
  const post = built(mat, (b) => {
    b.cyl(0, 0.62, 0, 0.16, 0.22, 0.8, "#b9854a", { seg: 16 });
    b.box(0, 0.16, 0.1, 2.2, 0.3, 1.0, "#2f7d6a", { r: 0.12 });
  });
  group.add(post);
  const out = screen(4.2, 1.15);
  group.add(out);
  const less = dome(mat, "− thưa", "#6fb4ff", 0.44), more = dome(mat, "+ mịn", "#ff6f9c", 0.44);
  less.group.position.set(-1.65, 0.55, 0.7);
  more.group.position.set(1.65, 0.55, 0.7);
  group.add(less.group, more.group);
  let k = 4, low = false, high = true, solved = false, baseY = 2.75;
  const lower = () => baseY - k * 0.13;
  function paint(instant) {
    const [w, h] = SIZES[k];
    photo.redraw((g, cw, ch) => drawGrid(g, pixels(w, h), w, h, 0, 0, cw, ch));
    out.show([`${w} × ${h} = ${(w * h).toLocaleString("vi-VN")} điểm`, [`24 bit, chưa nén: ${bytes(w * h * 3)}`, "#8a3f00"]]);
    const from = load.position.y, to = lower();
    if (instant) load.position.y = to;
    else tween(420, (e) => (load.position.y = from + (to - from) * e));
  }
  function set(n, quiet) {
    n = Math.max(0, Math.min(SIZES.length - 1, n));
    if (n === k) return;
    k = n;
    ctx.hint(false);
    if (!quiet) snd("slide", 40 + k * 45);
    paint();
    low ||= k === 0;
    high ||= k === SIZES.length - 1;
    const more1 = k === 1 ? "16 × 12 là 192 điểm ảnh." : "Thêm điểm thì mịn hơn, nặng hơn.";
    say(k === 0 ? "48 điểm: mèo vỡ ô, mà nhẹ tênh." : k === 4 ? "Mịn nhất, cũng nặng nhất." : more1);
    if (!solved && low && k >= 3) { solved = true; say("Nhiều điểm thì mịn mà nặng!"); ctx.done(); }
  }
  let grab = null;
  const hots = [
    ctx.hot({ label: "Bớt điểm ảnh", key: "less", at: [-1.65, 0.62, 0.7], w: 1.0, h: 1.0, tap: () => { less.press(); set(k - 1); } }),
    ctx.hot({ label: "Thêm điểm ảnh", key: "more", at: [1.65, 0.62, 0.7], w: 1.0, h: 1.0, tap: () => { more.press(); set(k + 1); } }),
    ctx.hot({ label: "Ảnh trên cân: vuốt ngang để đổi độ phân giải", key: "scale", at: [0, 2.3, 0], w: PW, h: PH,
      drag(e) { if (grab) set(grab.k + Math.round((e.clientX - grab.x) / 34)); }, drop() { grab = null; } }),
  ];
  hots[2].el.style.touchAction = "none";
  hots[2].el.addEventListener("pointerdown", (e) => (grab = { x: e.clientX, k }));
  return {
    title: "Cân độ phân giải", intro: "Bấm − cho ảnh thưa điểm đi.",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 5.95, 0.3] : [-2.45, 0, 0.3, 6.9, 4.4, 0.3]),
    hots,
    layout(t) {
      baseY = t ? 2.95 : 2.75;
      load.position.y = lower();
      out.position.set(t ? 0 : 4.7, t ? 5.35 : 2.4, 0);
      hots[2].at = [0, lower(), 0];
    },
    tick() { hots[2].at = [0, load.position.y, 0]; },
    enter() {
      k = 4; low = false; high = true; solved = false;
      paint(true);
      hots[0].el.classList.add("hint");
    },
    demo: { set },
    get state() { return { k, size: SIZES[k], solved }; },
  };
}
