/* Bảng cộng bi (dùng cho trạm 5 và trang sổ): hai hàng bi A, B; cột nào chạm thì bi rơi vào; hai viên nổ thành một viên nhảy sang trái. */
import { built, panel, fit, round, wait, squash, puffs } from "../core/kit-nha-may.js";
import { beads, GOLD, TEAL, PINK } from "./parts.js";

export const COLS = 5, GX = 0.92, R = 0.3;
export const cx = (bit) => (2 - bit) * GX;
export const Y = { carry: 4.45, a: 3.55, b: 2.7, out: 1.35, tag: 0.55 };

export function adder(group, mat, a, b) {
  const va = parseInt(a, 2), vb = parseInt(b, 2);
  /* sáu cột thì xích lại gần cho vừa bảng */
  const cols = Math.max(COLS, (va + vb).toString(2).length), gx = cols > COLS ? 0.8 : GX;
  const at_ = (bit) => ((cols - 1) / 2 - bit) * gx, r = cols > COLS ? 0.27 : R;
  group.add(built(mat, (g) => {
    g.box(0, 2.55, -0.35, cols * gx + 0.45, 4.7, 0.25, "#8a4a62", { r: 0.1 });
    g.box(0, 2.02, -0.14, cols * gx + 0.2, 0.09, 0.12, "#fff0d6", { r: 0.03 });
    for (let bit = 0; bit < cols; bit++) {
      for (const y of [Y.a, Y.b]) g.torus(at_(bit), y, -0.18, r + 0.02, 0.035, "#c98fb0", { seg: 22 });
      g.box(at_(bit), Y.out - r - 0.1, 0, gx - 0.18, 0.14, 0.55, "#d9a35a", { r: 0.05 });
    }
  }));
  const A = beads(group, mat, cols, r, TEAL), B = beads(group, mat, cols, r, PINK), C = beads(group, mat, cols + 1, r * 0.82, GOLD);
  const Z = beads(group, mat, cols + 1, r, GOLD);
  const boom = puffs(group, "#ffe27a", 24);
  const digit = (w, h) => panel(w, h);
  const outs = Array.from({ length: cols }, (_, bit) => {
    const p = digit(gx - 0.26, 0.66);
    p.position.set(at_(bit), Y.tag, 0.1);
    group.add(p);
    return p;
  });
  const glowCol = panel(gx * 0.94, 4.0, (c, W, H) => round(c, 0, 0, W, H, W * 0.42, "rgba(255,207,92,.3)"));
  glowCol.position.set(at_(0), 2.95, -0.2);
  group.add(glowCol);
  let at = 0, carry = 0, res = [], busy = false, end = 0;
  const write = (bit, v) => outs[bit].redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.28, v === undefined ? "#3a1a44" : GOLD);
    if (v !== undefined) fit(c, String(v), W / 2, H / 2 + 3, W * 0.8, H * 0.86, "#2a1030");
  });
  const len = Math.max(a.length, b.length);
  const api = {
    get at() { return at; }, get busy() { return busy; }, get done() { return at >= end; }, get carry() { return carry; },
    result: () => res.slice().reverse().join(""),
    reset() {
      at = 0; carry = 0; res = []; busy = false; end = len;
      if (va + vb >= 1 << len) end = len + 1;
      for (let bit = 0; bit < cols; bit++) {
        va >> bit & 1 ? A.set(bit, at_(bit), Y.a, 0.1) : A.hide(bit);
        vb >> bit & 1 ? B.set(bit, at_(bit), Y.b, 0.1) : B.hide(bit);
        C.hide(bit); Z.hide(bit); write(bit);
      }
      C.hide(cols); Z.hide(cols);
      glowCol.position.x = at_(0);
      glowCol.visible = true;
    },
    /* dựng ngay trạng thái sau k cột (sổ tay) */
    show(k) {
      api.reset();
      for (let bit = 0; bit < Math.min(k, end); bit++) {
        const total = (va >> bit & 1) + (vb >> bit & 1) + carry, low = total & 1;
        A.hide(bit); B.hide(bit); C.hide(bit);
        low ? Z.set(bit, at_(bit), Y.out, 0.2) : Z.hide(bit);
        carry = total >> 1;
        if (carry) C.set(bit + 1, at_(bit + 1), Y.carry, 0.2);
        write(bit, low);
        res.push(low);
        at++;
      }
      glowCol.position.x = at_(Math.min(at, cols - 1));
      glowCol.visible = at < end;
    },
    /* một cột: trả { total, out, carry } khi xong; alive() huỷ giữa chừng */
    async step(snd = () => {}, alive = () => true) {
      if (busy || at >= end) return null;
      busy = true;
      const bit = at, inA = va >> bit & 1, inB = vb >> bit & 1, total = inA + inB + carry;
      const mid = [at_(bit), 1.75 + 0.0, 0.35], parts = [];
      if (inA) parts.push([A, bit]);
      if (inB) parts.push([B, bit]);
      if (carry) parts.push([C, bit]);
      parts.forEach(([set, i], k) => set.to(i, mid[0] + (k - (parts.length - 1) / 2) * 0.34, mid[1], mid[2], { ms: 420, up: 0.2, delay: k * 90 }));
      if (parts.length) snd("drop", parts.length);
      await wait(parts.length ? 650 : 200);
      if (!alive()) return null;
      parts.forEach(([set, i]) => set.hide(i));
      const low = total & 1, up = total >> 1;
      if (up) {
        boom(mid[0], mid[1], 0.6);
        snd("burst");
        const t = bit + 1;
        C.set(t, mid[0], mid[1], 0.35);
        C.to(t, at_(t), Y.carry, 0.2, { ms: 520, up: 0.9 });
        snd("hop");
      }
      if (low) { Z.set(bit, ...mid); Z.to(bit, at_(bit), Y.out, 0.2, { ms: 320, up: 0, done: () => snd("tray", 1) }); }
      else snd("tray", 0);
      write(bit, low);
      squash(outs[bit], 0.25);
      res.push(low);
      carry = up;
      at++;
      await wait(up ? 620 : 380);
      if (!alive()) return null;
      glowCol.position.x = at_(Math.min(at, cols - 1));
      glowCol.visible = at < end;
      busy = false;
      return { bit, total, out: low, carry: up };
    },
  };
  api.reset();
  return api;
}
