/* Màn hình + chuột của bài 6. Chuột thật (pointerType mouse): mũi tên đứng đúng chỗ con trỏ trên màn hình, nút trái và bánh xe như thật.
   Điện thoại/iPad: con chuột 3D to trên bàn, đẩy bằng ngón tay thì mũi tên đi cùng hướng; chạm chuột = bấm nút trái. Phím mũi tên + Enter cũng được. */
import { THREE, shape, group, panel, isDark } from "../core/world.js";
import { table } from "../core/models-things.js";
import { arrow } from "./hinh.js";

const W = 3.2, H = 2.4, PX = 160, GAIN = 1.3;
export const SCREEN = { w: W * PX, h: H * PX };

/* chuột to: nút trái màu vàng (sáng khi đang bấm), bánh xe quay được */
export function bigMouse() {
  const body = shape((b) => {
    /* thân dẹt, dài: nhìn từ trên xuống ra hình con chuột */
    b.ball(0, 0.13, 0.1, 0.45, "#5aa9ee", { ky: 0.34, kz: 1.5, seg: 30 });
    b.cyl(0, 0.05, 0.1, 0.45, 0.47, 0.07, "#24628c", { kz: 1.5, seg: 30 });
    b.box(0, 0.225, -0.2, 0.07, 0.07, 0.56, "#24628c", { r: 0.02 });
    for (let i = 0; i < 9; i++) b.ball(Math.sin(i * 0.75) * 0.09, 0.09, -0.6 - i * 0.065, 0.04, "#35436e");
  });
  const side = (s, c) => shape((b) => b.box(s * 0.175, 0.235, -0.2, 0.27, 0.07, 0.5, c, { r: 0.034, glow: 0.2, ry: -s * 0.14 }));
  const left = group(side(-1, "#ffc53d")), right = group(side(1, "#f4f8ff"));
  const wheel = group(shape((b) => {
    b.cyl(0, 0, 0, 0.13, 0.13, 0.09, "#35436e", { rz: Math.PI / 2, seg: 20 });
    for (let i = 0; i < 6; i++) b.box(0, Math.cos(i * 1.047) * 0.13, Math.sin(i * 1.047) * 0.13, 0.1, 0.032, 0.032, "#ff6f7f", { rx: i * 1.047, r: 0.008 });
  }));
  wheel.position.set(0, 0.25, -0.22);
  const g = group(body, left, right, wheel);
  g.userData = { left, wheel };
  return g;
}

/* opts: paint(g, w, h, t) vẽ nội dung; move(u0,v0,u1,v1) -> [u,v]; press(), release(moved), wheel(d, nguồn) */
export function mouseRig(ctx, opts) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.62, -0.5, -1.3, 1.62, 3.55, 2.7] : [-2.85, -0.25, -0.9, 2.85, 2.65, 1.2], { yaw: 0, pitch: tall ? 0.55 : 0.34, lift: 0.08 }, true);
  const S = tall ? [0, 2.1, -1.1] : [-1.05, 1.3, -0.3];
  const PAD = tall ? [0, 0, 1.45] : [1.85, 0, 0.45];
  const R = tall ? [1.5, 0.9] : [0.85, 0.7];
  const SIZE = tall ? 1.45 : 1.15;
  ctx.add(table(tall ? 3.3 : 5.7, tall ? 4.0 : 2.5), 0, 0, tall ? 0.8 : 0.1);
  /* khung màn hình và chân */
  ctx.add(shape((b) => {
    b.box(0, 0, -0.08, W + 0.2, H + 0.2, 0.12, "#62b4ff", { r: 0.06 });
    b.box(0, -H / 2 - (S[1] - H / 2) / 2 - 0.05, -0.14, 0.35, S[1] - H / 2, 0.14, "#4f8fd4", { r: 0.04 });
  }), ...S);
  const scr = panel(W, H, null, { px: PX, alpha: false });
  ctx.add(scr, S[0], S[1], S[2]);
  ctx.add(shape((b) => b.box(0, 0.02, 0, R[0] + SIZE, 0.04, R[1] + SIZE * 1.3, isDark() ? "#4a5590" : "#a9c4ff", { r: 0.02 })), PAD[0], 0, PAD[2] + 0.05);
  const mouse = bigMouse();
  mouse.scale.setScalar(SIZE);
  mouse.rotation.x = 0.22;
  ctx.add(mouse, ...PAD);

  const st = ctx.mem("rig", () => ({ u: 0.5, v: 0.62 }));
  let dirty = true, down = false, start = null, last = null, moved = 0, t = 0;
  const rig = {
    st, mouse,
    get u() { return st.u; }, get v() { return st.v; }, get down() { return down; },
    dirty() { dirty = true; },
    /* đặt mũi tên tới (u,v), đi qua luật tường nếu có */
    go(u, v) {
      u = Math.max(0.01, Math.min(0.99, u));
      v = Math.max(0.01, Math.min(0.99, v));
      if (opts.move) [u, v] = opts.move(st.u, st.v, u, v);
      if (u === st.u && v === st.v) return;
      moved += Math.abs(u - st.u) + Math.abs(v - st.v);
      st.u = u; st.v = v;
      dirty = true;
    },
    press() { down = true; moved = 0; dirty = true; ctx.sfx.clack(true); opts.press?.(); },
    release() { if (!down) return; down = false; dirty = true; opts.release?.(moved > 0.03); },
    click() { rig.press(); rig.release(); mouse.userData.left.position.y = -0.06; ctx.later(160, () => (mouse.userData.left.position.y = 0)); },
  };
  const toScreen = (u, v) => ctx.world.stage.project(S[0] + (u - 0.5) * W, S[1] + (0.5 - v) * H, S[2]);
  /* con trỏ thật -> toạ độ trên màn hình */
  const absolute = (e) => {
    const p = ctx.world.onWall(e.clientX, e.clientY, S[2]);
    if (p) rig.go((p.x - S[0]) / W + 0.5, 0.5 - (p.y - S[1]) / H);
  };
  const relative = (dx, dy) => {
    const [x0] = toScreen(0, 0), [x1] = toScreen(1, 0), wpx = Math.max(120, x1 - x0);
    rig.go(st.u + (dx * GAIN) / wpx, st.v + (dy * GAIN) / (wpx * (H / W)));
  };
  const chrome = (e) => e.target.closest?.(".tb, .scrim, .start");
  ctx.listen("pointermove", (e) => { if (e.pointerType === "mouse" && !chrome(e)) absolute(e); });
  ctx.listen("pointerdown", (e) => { if (e.pointerType === "mouse" && !e.button && !chrome(e)) { absolute(e); rig.press(); } });
  ctx.listen("pointerup", (e) => { if (e.pointerType === "mouse") rig.release(); });
  ctx.listen("wheel", (e) => opts.wheel?.(e.deltaY / 500, "banh"), { passive: true });
  ctx.listen("keydown", (e) => {
    const d = { ArrowLeft: [-0.06, 0], ArrowRight: [0.06, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.code];
    if (!d) return;
    e.preventDefault();
    if (opts.wheel && d[1]) return opts.wheel(d[1] * 4, "phim");
    rig.go(st.u + d[0], st.v + d[1]);
  });
  /* ngón tay đẩy con chuột to */
  const it = ctx.touch.add({
    key: "chuot", obj: mouse, r: 0.62, box: [1.0 * SIZE, 1.1 * SIZE], off: [0, 0.25, 0], label: "Con chuột máy tính", bob: false,
    move(w, e) {
      if (e.pointerType === "mouse" || !last) return;
      if (opts.wheelOnly) opts.wheel((e.clientY - last[1]) / 150, "vuot");
      else relative(e.clientX - last[0], e.clientY - last[1]);
      last = [e.clientX, e.clientY];
    },
    moveEnd() { last = null; },
    tap() {
      if (start === "mouse") return void (start = null);
      if (opts.tap) return opts.tap();
      rig.click();
    },
  });
  /* chạm vào màn hình: con chuột nhún, nhắc bé dùng chuột */
  ctx.touch.add({ key: "man", obj: scr, r: 1.2, box: [W, H], label: "Màn hình máy tính", bob: false, under: true, tap: () => ctx.squash(mouse, 0.2) });
  it.el.addEventListener("pointerdown", (e) => { start = e.pointerType; last = [e.clientX, e.clientY]; });
  let drawn = 0;
  ctx.tick((dt) => {
    t += dt;
    drawn += dt;
    /* chuột 3D đi theo mũi tên */
    mouse.position.set(PAD[0] + (st.u - 0.5) * R[0], PAD[1] + 0.18, PAD[2] + (st.v - 0.5) * R[1]);
    mouse.userData.left.position.y = down ? -0.06 : mouse.userData.left.position.y;
    if (!dirty && !(opts.alive && drawn > 0.07)) return;
    dirty = false;
    drawn = 0;
    scr.redraw((g, w, h) => {
      g.save();
      opts.paint(g, w, h, t);
      g.restore();
      arrow(g, st.u * w, st.v * h, h * 0.13);
    });
  });
  /* robot kiểm thử: chỗ mũi tên, các đích và độ lợi khi đẩy bằng ngón */
  ctx.probe(() => ({ cur: toScreen(st.u, st.v), aim: (opts.aim?.() || []).map(([u, v]) => toScreen(u, v)), gain: GAIN }));
  return rig;
}
/* đích đã trúng chưa (khoảng cách tính theo chiều cao màn hình) */
export const hit = (rig, u, v, r) => Math.hypot((rig.u - u) * (W / H), rig.v - v) < r;
