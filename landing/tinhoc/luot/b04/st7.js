/* Trạm 7: số của em thành vòng tay tám hạt đèn. Kéo vòng hoặc bấm − +; link đố bạn đọc số. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, fit, round, panel, wait, puffs, squash } from "../core/kit-nha-may.js";
import { glow } from "../core/fx.js";
import { screen, dome, bin } from "./parts.js";

export const BOX7 = [-2.75, 0, 0.3, 2.75, 5.4, 0.3];
const bx = (bit) => (3.5 - bit) * 0.62, by = (bit) => 2.45 + 0.62 * (bx(bit) / 2.2) ** 2;

export function bracelet(group, mat) {
  group.add(built(mat, (b) => {
    for (let k = 0; k < 30; k++) {
      const a = (k / 30) * Math.PI * 2;
      if (Math.sin(a) < 0.25) continue;
      b.ball(Math.cos(a) * 2.45, 2.98 + Math.sin(a) * 0.55, -0.55, 0.11, "#c98fb0");
    }
    for (let bit = 0; bit < 7; bit++) b.ball((bx(bit) + bx(bit + 1)) / 2, (by(bit) + by(bit + 1)) / 2, -0.05, 0.08, "#d9a35a");
  }));
  const list = Array.from({ length: 8 }, (_, bit) => {
    const g = new THREE.Group();
    const off = built(mat, (b) => b.ball(0, 0, 0, 0.27, "#6b4466", { seg: 18, seg2: 14 }));
    const on = built(mat, (b) => b.ball(0, 0, 0, 0.3, "#ffd65a", { seg: 18, seg2: 14, glow: 1 }));
    const halo = glow(0xffd65a, 1.5, 0.75);
    g.add(off, on, halo);
    g.position.set(bx(bit), by(bit), 0.1);
    const w = panel(0.56, 0.34, (c, W, H) => { round(c, 0, 0, W, H, H / 2, "#3a1a44"); fit(c, String(1 << bit), W / 2, H / 2 + 1, W * 0.86, H * 0.82, "#ffe9a8"); });
    w.position.set(bx(bit), by(bit) - 0.55, 0.25);
    group.add(g, w);
    return { g, on, off, halo };
  });
  return {
    set(v) { list.forEach((l, bit) => { const lit = !!(v & (1 << bit)); l.on.visible = l.halo.visible = lit; l.off.visible = !lit; }); },
    pop(bit) { squash(list[bit].g, 0.35); },
  };
}

export function station7(ctx) {
  const { mat, group, snd, say } = ctx;
  const dare = /^n(\d{1,3})$/.exec(ctx.dare || "");
  const secret = dare && +dare[1] > 0 && +dare[1] < 256 ? +dare[1] : null;
  const band = bracelet(group, mat);
  const out = screen(3.6, 1.25);
  out.position.set(0, 4.55, 0);
  group.add(out);
  const less = dome(mat, "− 1", "#6fb4ff", 0.5), more = dome(mat, "+ 1", "#ff6f9c", 0.5);
  less.group.position.set(-1.35, 0.7, 0.4);
  more.group.position.set(1.35, 0.7, 0.4);
  group.add(less.group, more.group);
  const spark = puffs(group, "#ffe27a", 30);
  let v = 16, solved = false, finished = false, grab = null, touched = false;
  /* khách giải đố: đèn của bạn ở trên vòng, số mình đoán trên màn */
  const paint = () => {
    band.set(secret && !solved ? secret : v);
    if (secret) out.show(solved ? [[String(secret), "#2a1030"], [bin(secret, 8), "#0f6b55"]] : [String(v), ["số em đoán", "#8a3f00"]]);
    else out.show([String(v), [bin(v, 8), "#8a3f00"]]);
    ctx.save.num = secret ? ctx.save.num : v;
    ctx.persist();
  };
  function set(n, quiet) {
    n = Math.max(0, Math.min(255, n | 0));
    if (n === v) return;
    const diff = v ^ n;
    v = n;
    touched = true;
    ctx.hint(false);
    for (let bit = 0; bit < 8; bit++) if (diff >> bit & 1) band.pop(bit);
    if (!quiet) snd("dial", v & 1);
    paint();
    check();
  }
  async function check() {
    if (secret) {
      if (solved) return;
      if (v !== secret) return void say(v > secret ? "Số em đang lớn hơn đèn." : v ? "Số em đang nhỏ hơn đèn." : "Đọc đèn, chỉnh số cho khớp.");
      solved = true;
      paint();
      snd("good");
      spark(0, 3.2, 0.6);
      say(`Giải được! Đèn đó là ${secret}.`);
      return ctx.done();
    }
    say(`${v} = ${bin(v)}. ${v === 255 ? "Sáng hết!" : "Khoe với bạn đi."}`);
    if (finished || !touched) return;
    finished = true;
    const alive = ctx.token();
    await wait(700);
    if (!alive()) return;
    spark(0, 3.2, 0.6);
    ctx.done();
  }
  const step = (d, dome3) => { dome3.press(); set(v + d); };
  const hots = [
    ctx.hot({ label: "Bớt 1", key: "less", at: [-1.35, 0.8, 0.5], w: 1.3, h: 1.1, tap: () => step(-1, less) }),
    ctx.hot({ label: "Thêm 1", key: "more", at: [1.35, 0.8, 0.5], w: 1.3, h: 1.1, tap: () => step(1, more) }),
    ctx.hot({ label: "Vòng tay: kéo ngang để đổi số, hoặc dùng phím mũi tên trái phải", key: "band", at: [0, 2.65, 0.4], w: 5.0, h: 1.7,
      drag(e) {
        if (!grab) return;
        set(grab.v + Math.round((e.clientX - grab.x) / 7));
      },
      drop() { grab = null; },
      tap(e) {
        if (!e.detail) return;
        const x = ctx.world(e.clientX, e.clientY, 0.1)[0], bit = Math.max(0, Math.min(7, Math.round(3.5 - x / 0.62)));
        if (!secret) set(v ^ (1 << bit));
        else say(`Hạt này đáng ${1 << bit}.`);
      } }),
  ];
  const h = hots[2].el;
  h.addEventListener("pointerdown", (e) => (grab = { x: e.clientX, v }));
  h.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); set(v + (e.key === "ArrowRight" ? 1 : -1)); }
  });
  return {
    title: "Vòng tay đèn",
    intro: secret ? "Bạn đố: vòng đèn này là số mấy?" : "Tuổi em là mấy? Chỉnh cho đèn sáng.",
    box: () => BOX7,
    hots,
    secret,
    enter() {
      finished = false; solved = false; touched = false;
      v = secret ? 0 : ctx.save.num ?? 10;
      paint();
      snd("grow");
      hots[1].el.classList.add("hint");
      ctx.share?.();
    },
    demo: { set: (n) => set(n), step: (d) => step(d, d > 0 ? more : less) },
    get state() { return { v, solved, secret }; },
    band,
    get num() { return v; },
  };
}
