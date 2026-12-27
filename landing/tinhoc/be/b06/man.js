/* Màn hình + chuột của bài 6. Chuột thật (pointerType mouse): mũi tên đứng đúng chỗ con trỏ trên màn hình, nút trái và bánh xe như thật.
   Điện thoại/iPad: con chuột 3D to trên bàn, đẩy bằng ngón tay thì mũi tên đi cùng hướng; chạm chuột = bấm nút trái. Phím mũi tên + Enter cũng được. */
import { shape, panel, isDark, disposeTree } from "../core/world.js";
import { mouseModel, cord, TIP } from "../core/mouse3d.js";
import { table } from "../core/models-things.js";
import { arrow } from "./hinh.js";
import { Vector3 } from "/vu-tru/lib/three.module.min.js";

const W = 3.2, H = 2.4, PX = 160, GAIN = 1.3;
export const SCREEN = { w: W * PX, h: H * PX };

/* chuột to trên bàn: nút trái ngả xanh (lún và đậm lên khi bấm), bánh xe quay được */
export function bigMouse() { return mouseModel("#f4f6ff"); }

/* opts: paint(g, w, h, t) vẽ nội dung; move(u0,v0,u1,v1) -> [u,v]; press(), release(moved), wheel(d, nguồn) */
export function mouseRig(ctx, opts) {
  const tall = ctx.portrait;
  /* màn hình là nơi bé nhìn: to nhất có thể, khung ôm sát */
  const K = tall ? 1.04 : 1.3, SW = W * K, SH = H * K;
  ctx.frame(tall ? [-1.6, 0.05, -1.2, 1.6, 3.55, 2.05] : [-2.95, -0.15, -0.6, 3.05, ctx.short ? 3.6 : 3.4, 1.2], { yaw: 0, pitch: tall ? 0.56 : 0.4, lift: 0.06 }, true);
  const S = tall ? [0, 1.95, -0.95] : [-0.82, 1.85, -0.35];
  const PAD = tall ? [0, 0, 1.25] : [2.3, 0, 0.42];
  const R = tall ? [1.5, 0.75] : [0.6, 0.6];
  const SIZE = tall ? 1.35 : 1.2;
  ctx.add(table(tall ? 3.3 : 6.3, tall ? 3.8 : 2.4), 0, 0, tall ? 0.6 : 0.1);
  /* khung màn hình và chân */
  ctx.add(shape((b) => {
    b.box(0, 0, -0.08, SW + 0.2, SH + 0.2, 0.12, "#62b4ff", { r: 0.06 });
    b.box(0, -SH / 2 - (S[1] - SH / 2) / 2 - 0.05, -0.14, 0.35, Math.max(0.1, S[1] - SH / 2), 0.14, "#4f8fd4", { r: 0.04 });
    b.box(0, 0.04 - S[1], -0.1, 1.1, 0.08, 0.5, "#4f8fd4", { r: 0.03 });
  }), ...S);
  const scr = panel(SW, SH, null, { px: PX, alpha: false });
  ctx.add(scr, S[0], S[1], S[2]);
  ctx.add(shape((b) => b.box(0, 0.02, 0, R[0] + SIZE, 0.04, R[1] + SIZE * 1.4, isDark() ? "#3d478c" : "#5d86d8", { r: 0.02 })), PAD[0], 0, PAD[2] + 0.02);
  const mouse = bigMouse();
  mouse.scale.setScalar(SIZE);
  mouse.rotation.order = "YXZ";
  mouse.rotation.set(0.62, -0.22, 0);
  ctx.add(mouse, ...PAD);
  /* dây chuột nối tới chân màn hình, vẽ lại khi chuột đi */
  const tip = new Vector3(), foot = [S[0] + (PAD[0] > S[0] + 1 ? 0.5 : 0.25), 0.05, S[2] - 0.05];
  let wire = null, wired = "";
  const rewire = () => {
    const key = mouse.position.x.toFixed(3) + mouse.position.z.toFixed(3);
    if (key === wired) return;
    wired = key;
    if (wire) disposeTree(wire);
    mouse.updateMatrix();
    tip.set(...TIP).applyMatrix4(mouse.matrix);
    const mx = (tip.x + foot[0]) / 2, mz = (tip.z + foot[2]) / 2;
    wire = ctx.add(cord([[tip.x, tip.y, tip.z], [tip.x, tip.y * 0.6, tip.z - 0.22], [mx + (tall ? 0.55 : 0.1), 0.05, mz + (tall ? 0 : 0.25)], foot], 0.032));
  };
  const st = ctx.mem("rig", () => ({ u: 0.5, v: 0.62 }));
  let dirty = true, flash = 0, down = false, start = null, last = null, moved = 0, t = 0;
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
    click() { rig.press(); rig.release(); flash = performance.now() + 220; },
  };
  const toScreen = (u, v) => ctx.world.stage.project(S[0] + (u - 0.5) * SW, S[1] + (0.5 - v) * SH, S[2]);
  /* con trỏ thật -> toạ độ trên màn hình */
  const absolute = (e) => {
    const p = ctx.world.onWall(e.clientX, e.clientY, S[2]);
    if (p) rig.go((p.x - S[0]) / SW + 0.5, 0.5 - (p.y - S[1]) / SH);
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
    key: "chuot", obj: mouse, r: 0.62, box: [0.95 * SIZE, 1.15 * SIZE], off: [0, 0.2, 0], label: "Con chuột máy tính", bob: false,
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
  ctx.touch.add({ key: "man", obj: scr, r: 1.2, box: [SW, SH], label: "Màn hình máy tính", bob: false, under: true, tap: () => ctx.squash(mouse, 0.2) });
  it.el.addEventListener("pointerdown", (e) => { start = e.pointerType; last = [e.clientX, e.clientY]; });
  let drawn = 0;
  ctx.tick((dt) => {
    t += dt;
    drawn += dt;
    /* chuột 3D đi theo mũi tên */
    mouse.position.set(PAD[0] + (st.u - 0.5) * R[0], PAD[1] + 0.36, PAD[2] + (st.v - 0.5) * R[1]);
    mouse.userData.press(down || performance.now() < flash);
    rewire();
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
