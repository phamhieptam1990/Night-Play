/* Sổ tay cho cảnh "Điện thoại": mỗi trang là một máy giả vẽ theo trạng thái; mục lục là tường ô nhớ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createSo } from "./so/so.js";
import { built, squash } from "./kit-nha-may.js";
import { phone, board } from "./phone-kit.js";
import { light } from "./phone-room.js";

const BOX = [-2.3, 0.3, -0.3, 2.3, 5.9, 0.5], VIEW = { yaw: 0.04, pitch: 0.12 };
const NOTE = { tick: (c) => c.sound.tick(), flip: (c) => c.sound.swoosh() };

export function pageKit(makeRoom) {
  const hall = (ctx) => { light(ctx.mat); makeRoom.room(ctx.b, ctx.group, 1, 48, 0); return built; };
  function stage(ctx) {
    hall(ctx);
    const ph = phone(ctx.mat, 2.9, 3.7);
    ph.group.position.set(0, 2.45, 0);
    const out = board(4.3, 1.1);
    out.position.set(0, 5.1, 0.2);
    ctx.group.add(ph.group, out);
    return { ph, note: (a, b, col = "#8a3f00") => { out.show(a, b, col); squash(out, 0.12); } };
  }
  /* draw(c, W, H, state); note(state) -> [dòng 1, dòng 2, màu?]; why -> [dòng 1, dòng 2] */
  const page = ({ draw, note, first, why }) => (ctx) => {
    const s = stage(ctx);
    const set = (v, o = {}) => {
      const k = v ?? first;
      s.ph.show((c, W, H) => draw(c, W, H, k));
      s.note(...note(k));
      if (v != null && !o.instant) { s.ph.pop(); NOTE.tick(ctx); }
    };
    return { box: BOX, view: VIEW, set, why(on) { if (on && why) s.note(...why); } };
  };
  /* đề: máy hiện câu hỏi, chạy vài khung rồi ra đáp án */
  const quiz = ({ draw, ask, frames, end }) => (ctx) => {
    const s = stage(ctx);
    const paint = (k) => s.ph.show((c, W, H) => draw(c, W, H, k));
    const reset = () => { ctx.stopTimers(); paint(frames[0]); s.note(ask[0], ask[1]); };
    return {
      box: BOX, view: VIEW, set: reset,
      run(done) {
        reset();
        frames.forEach((k, i) => ctx.later(250 + i * 550, () => { paint(k); squash(s.ph.group, 0.07); NOTE.flip(ctx); }));
        ctx.later(300 + frames.length * 550, () => { s.note(end[0], end[1], "#0f6b55"); ctx.sound.ding(); done(); });
      },
    };
  };
  const toc = (dark, lit) => (ctx) => {
    const flat = innerHeight < 500 && innerWidth > innerHeight;
    const N = flat ? 4 : 2, W = flat ? 2.1 : 2.3, H = flat ? 2.0 : 1.25, TOP = flat ? 4.5 : 5.2;
    /* máy dọc thấp: chừa đáy rộng hơn để hàng tủ cuối không nằm dưới thanh lật trang */
    const low = innerHeight < 600 ? -0.1 : 0.9;
    hall(ctx);
    const cells = [], sheets = [], off = new THREE.Color(dark), on = new THREE.Color(lit);
    for (let i = 0; i < 8; i++) {
      const x = ((i % N) - (N - 1) / 2) * (W + 0.1), y = TOP - Math.floor(i / N) * (H + 0.12);
      ctx.b.box(x, y, -0.45, W, H, 0.1, "#4a3a66", { r: 0.04 });
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.14), new THREE.MeshBasicMaterial({ color: off.clone() }));
      sheet.position.set(x, y, -0.39);
      ctx.group.add(sheet);
      sheets.push(sheet);
      cells.push({ at: [x, y, -0.35], w: W - 0.08, h: H - 0.06 });
    }
    let got = new Set();
    ctx.tick((dt) => { const k = ctx.reduce ? 1 : Math.min(1, dt * 7); sheets.forEach((m, i) => m.material.color.lerp(got.has(i) ? on : off, k)); });
    return {
      box: flat ? [-4.5, 1.2, -0.4, 4.5, 5.6, -0.3] : [-2.45, low, -0.4, 2.45, 5.9, -0.3], view: { yaw: 0, pitch: 0.04 }, cells,
      light(list) { got = new Set(list); },
    };
  };
  return { page, quiz, toc };
}

export function phoneBook({ id, title, stage, pages, entries, print, toc, noun }) {
  return createSo({
    id, title, stage, pages, print, ambient: "shop",
    toc: {
      scene: toc, entries: entries.map(([eid, label, icon, key]) => ({ id: eid, label, icon, key })),
      words: { left: (n) => `Còn ${n} ô chưa mở.`, all: `Đủ cả ${noun}. Đỉnh!`, hint: (got, n) => `Đã mở ${got}/${n} ô. Chạm một ô để xem.` },
    },
  });
}
