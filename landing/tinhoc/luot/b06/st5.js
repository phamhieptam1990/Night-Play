/* Trạm 5: chạm lên sóng âm để cắm cọc đo, rồi nghe âm máy dựng lại. Cọc thưa thì méo, cọc dày thì sát. */
import { built, panel } from "../core/kit-nha-may.js";
import { screen } from "../b04/parts.js";
import { isMuted } from "../core/sound.js";
import { voice } from "./audio.js";
import { real, rebuilt, even, scope } from "./wave.js";

const PW = 4.5, PH = 2.7, BITS = [1, 2, 3, 4, 8];

export function station5(ctx) {
  const { mat, group, snd, say } = ctx;
  const frame = built(mat, (b) => b.box(0, 0, -0.12, PW + 0.28, PH + 0.28, 0.2, "#2f7d6a", { r: 0.08 }));
  const view = panel(PW, PH, null, { px: 180 });
  frame.add(view);
  group.add(frame);
  const out = screen(4.2, 1.15);
  group.add(out);
  let list = [], bits = 3, heard = new Set(), solved = false;
  const bitsTotal = () => list.length * bits;
  function paint() {
    view.redraw((g, W, H) => scope(g, W, H, list, bits));
    out.show([`${list.length} mẫu × ${bits} bit`, [`= ${bitsTotal()} bit · ${2 ** bits} nấc`, "#8a3f00"]]);
  }
  function stake(t) {
    t = Math.max(0, Math.min(0.999, t));
    if (list.some((s) => Math.abs(s - t) < 0.012)) return;
    list.push(t);
    list.sort((a, b) => a - b);
    ctx.hint(false);
    snd("stake", (real(t) + 1) / 2);
    paint();
    say(list.length < 4 ? "Mỗi cọc là một lần đo. Cắm thêm." : "Bấm Nghe cọc xem máy dựng ra gì.");
    buttons();
  }
  function listen(mine) {
    if (mine && !list.length) return say("Chưa có cọc nào. Chạm lên sóng đã.");
    if (isMuted()) return say("Loa đang tắt. Bật loa để nghe.");
    const l = [...list], b = bits;
    voice.fn = mine ? (x) => rebuilt(l, b, x) : real;
    snd("wave");
    if (!mine) { say("Đây là sóng thật, nét đứt."); heard.add("real"); return; }
    heard.add("mine");
    say(l.length < 10 ? "Cọc thưa: tiếng khác hẳn, méo." : bits < 3 ? "Ít nấc quá: tiếng rè." : "Cọc dày, nhiều nấc: nghe sát thật.");
    if (!solved && l.length >= 4) { solved = true; ctx.done(); }
  }
  function dense() {
    list = even(list.length >= 24 ? 48 : 24);
    snd("stake", 0.8);
    paint();
    say(`${list.length} cọc đều nhau. Bậc thang bám sóng hơn.`);
    buttons();
  }
  function cycle() {
    bits = BITS[(BITS.indexOf(bits) + 1) % BITS.length];
    snd("tick");
    paint();
    say(`${bits} bit mỗi mẫu: ${2 ** bits} nấc độ cao.`);
    buttons();
  }
  function buttons() {
    ctx.actions([
      { key: "bits", text: `${bits} bit`, label: `Đổi số bit mỗi mẫu, đang là ${bits}`, fn: cycle },
      { key: "dense", text: "Cắm đều", fn: dense },
      { key: "real", text: "Nghe thật", fn: () => listen(false) },
      { key: "mine", text: "Nghe cọc", fn: () => listen(true) },
      { key: "clear", text: "Xoá", fn: () => { list = []; snd("tick"); paint(); buttons(); say("Cắm lại từ đầu."); } },
    ]);
  }
  const hot = ctx.hot({ label: "Sóng âm: chạm để cắm cọc đo", key: "wave", at: [0, 2.4, 0], w: PW, h: PH,
    tap: (e) => {
      if (!e.detail) return stake(((list.length * 0.137) % 1) + 0.03);
      const x = ctx.world(e.clientX, e.clientY, 0)[0];
      stake((x / PW + 0.5 - 24 / (PW * 180)) / (1 - 48 / (PW * 180)));
    } });
  let y = 2.4;
  return {
    title: "Cọc đo sóng âm", intro: "Chạm lên sóng để cắm cọc đo.",
    box: (t) => (t ? [-2.45, 0.6, 0, 2.45, 5.5, 0] : [-2.45, 0.9, 0, 6.9, 4.1, 0]),
    hots: [hot],
    layout(t) {
      y = t ? 2.6 : 2.45;
      frame.position.set(0, y, 0);
      hot.at = [0, y, 0];
      out.position.set(t ? 0 : 4.7, t ? 4.85 : 2.45, 0);
    },
    enter() {
      list = []; bits = 3; heard = new Set(); solved = false;
      paint();
      buttons();
      hot.el.classList.add("hint");
    },
    demo: { stake, dense, cycle, listen },
    get state() { return { n: list.length, bits, solved, heard: [...heard] }; },
  };
}
