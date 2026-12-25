/* Trạm 2: gạt tấm phông sau lưng con 39. Cùng dữ liệu, khác thông tin. */
import { tween } from "../core/kit-nha-may.js";
import { screen } from "../b04/parts.js";
import { chip, DATA, backdrop, SCENE_SAY, belt } from "./kit.js";

export function station2(ctx) {
  const { mat, group, snd, say } = ctx;
  const back = backdrop(4.4, 3.1);
  back.position.set(0, 2.65, -0.5);
  group.add(back);
  const stand = belt(mat, 3.0);
  stand.position.set(0, 0.95, 0.1);
  group.add(stand);
  const c = chip(mat, DATA[0], 1.15);
  c.position.set(0, 1.65, 0.3);
  group.add(c);
  const out = screen(4.2, 1.2);
  group.add(out);
  let kind = "trong", seen = new Set(), solved = false, grab = null, busy = false;
  const paint = () => { out.show([SCENE_SAY[kind][1], [SCENE_SAY[kind][0], "#8a3f00"]]); out.pop(); };
  async function set(k) {
    if (k === kind || busy) return;
    busy = true;
    ctx.hint(false);
    kind = k;
    snd("flip");
    const alive = ctx.token();
    await tween(170, (e) => (back.scale.x = 1 - e * 0.98));
    back.show(kind);
    await tween(220, (e) => (back.scale.x = 0.02 + e * 0.98));
    busy = false;
    if (!alive()) return;
    paint();
    buttons();
    say(kind === "troi" ? "Phông thời tiết: trời nắng gắt!" : kind === "kham" ? "Phông phòng khám: bạn đang sốt!" : "Bỏ phông: 39 lại chưa nói gì.");
    if (kind !== "trong") seen.add(kind);
    if (!solved && seen.size === 2) {
      solved = true;
      say("Cùng dữ liệu, khác thông tin!");
      snd("good");
      ctx.done();
    }
  }
  const next = (d) => { const L = ["kham", "trong", "troi"]; set(L[Math.max(0, Math.min(2, L.indexOf(kind) + d))]); };
  function buttons() {
    ctx.actions([
      { key: "kham", text: "Phòng khám", fn: () => set("kham") },
      { key: "troi", text: "Thời tiết", fn: () => set("troi") },
    ]);
  }
  const hot = ctx.hot({ label: "Tấm phông: vuốt ngang để đổi bối cảnh", key: "back", at: [0, 2.9, 0], w: 4.4, h: 2.6,
    drag(e) { if (grab !== null && Math.abs(e.clientX - grab) > 45) { next(e.clientX > grab ? 1 : -1); grab = null; } },
    drop() { grab = null; },
    tap: () => set(kind === "troi" ? "kham" : "troi") });
  hot.el.style.touchAction = "none";
  hot.el.addEventListener("pointerdown", (e) => (grab = e.clientX));
  return {
    title: "Gạt phông nền", intro: "Đổi phông sau lưng 39. Xem gì đổi?",
    box: (t) => (t ? [-2.35, 0.2, 0, 2.35, 5.8, 0] : [-2.35, 0.2, 0, 6.9, 4.3, 0]),
    hots: [hot],
    layout(t) { out.position.set(t ? 0 : 4.7, t ? 5.0 : 2.5, 0); },
    enter() {
      kind = "trong"; seen = new Set(); solved = false; busy = false;
      back.scale.x = 1;
      back.show(kind);
      paint();
      buttons();
      hot.el.classList.add("hint");
    },
    demo: { set },
    get state() { return { kind, seen: [...seen], solved, busy }; },
  };
}
