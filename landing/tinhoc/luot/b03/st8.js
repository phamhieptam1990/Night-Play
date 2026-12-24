/* Trạm 8: tự làm thẻ của em. Mỗi dòng trên thẻ là một kiểu dữ liệu; máy đóng kèm mã từng chữ trong tên. */
import { built, panel, fit, round, icon, squash, tween, wait, puffs, ease } from "../core/kit-nha-may.js";
import { chars, code } from "./types.js";
import { $ } from "../core/ui.js";

export const BOX8 = [-1.75, 0, -0.4, 1.75, 4.55, 0.5];
export const secretOf = (name) => chars(name.trim()).map(code).join(".");
const nameOf = (s) => { try { return String.fromCodePoint(...s.split(".").map(Number)); } catch (e) { return ""; } };
const FACES = ["#4d94ff", "#f0609e", "#22c99a", "#b07cff"];
const CARD = { w: 3.1, h: 4.0, y: 2.45 };

export function station8(ctx) {
  const { mat, group, snd, say } = ctx;
  const guest = ctx.dare && nameOf(ctx.dare) ? ctx.dare : null;
  const sheet = built(mat, (b) => b.box(0, CARD.y, -0.12, CARD.w + 0.18, CARD.h + 0.18, 0.2, "#e9c58b", { r: 0.09 }));
  group.add(sheet);
  group.add(built(mat, (b) => {
    b.box(0, 0.1, -0.1, 3.7, 0.42, 0.9, "#31535c", { r: 0.16 });
    b.box(0, 0.33, -0.05, 3.3, 0.06, 0.3, "#0c2a30", { r: 0.02 });
  }));
  const card = panel(CARD.w, CARD.h, null, { px: 320 });
  card.position.set(0, CARD.y, 0.02);
  group.add(card);
  const spark = puffs(group, "#ffe27a", 24);
  const s = { name: "", face: 0, age: 16, ok: true, height: 1.52, ...ctx.save.card };
  let touched = new Set(), finished = false, solved = false;
  const input = $("#name");

  function draw(g, W, H) {
    const u = W / 310;
    round(g, 0, 0, W, H, 26 * u, "#fffaf0");
    round(g, 0, 0, W, 50 * u, 26 * u, "#16535c");
    g.fillStyle = "#16535c";
    g.fillRect(0, 26 * u, W, 24 * u);
    fit(g, guest ? "THẺ BÍ MẬT" : "THẺ CỦA TỚ", W / 2, 26 * u, W * 0.8, 26 * u, "#fff6df");
    const chip = (t, x, y, color) => {
      g.font = `900 ${13 * u}px ui-rounded, system-ui, sans-serif`;
      const w = g.measureText(t).width + 16 * u;
      round(g, x - w / 2, y - 10 * u, w, 20 * u, 10 * u, color);
      fit(g, t, x, y + u, w, 13 * u, "#10323a");
    };
    round(g, 16 * u, 62 * u, 104 * u, 104 * u, 18 * u, FACES[s.face]);
    icon(g, "face", 68 * u, 116 * u, 90 * u, "#fff");
    chip("đa phương tiện", 68 * u, 180 * u, "#ffc2dd");
    fit(g, "Tuổi", 176 * u, 80 * u, 90 * u, 17 * u, "#55696e", 800);
    fit(g, String(guest ? "??" : s.age), 252 * u, 82 * u, 70 * u, 38 * u, "#10323a");
    chip("số nguyên", 214 * u, 112 * u, "#ffd9ac");
    fit(g, "Cao", 176 * u, 142 * u, 90 * u, 17 * u, "#55696e", 800);
    fit(g, guest ? "?,??" : s.height.toFixed(2).replace(".", ",") + " m", 252 * u, 144 * u, 92 * u, 28 * u, "#10323a");
    chip("số thực", 214 * u, 172 * u, "#e2ccff");
    const name = s.name.trim();
    const shown = guest ? (solved ? name : "Ai đây?") : name || "Tên của tớ";
    fit(g, shown, W / 2, 222 * u, W * 0.86, 34 * u, name || guest ? "#10323a" : "#9aa8ab");
    chip("văn bản", W / 2, 251 * u, "#bcd7ff");
    /* mã từng chữ: đây là thứ máy thật sự cất */
    const list = guest ? guest.split(".") : chars(name).map(code);
    const row = list.length ? list.join(" ") : "mã sẽ hiện ở đây";
    round(g, 14 * u, 270 * u, W - 28 * u, 48 * u, 12 * u, "#10323a");
    const cut = list.length > 6 ? Math.ceil(list.length / 2) : 0;
    if (cut) [list.slice(0, cut), list.slice(cut)].forEach((l, i) => fit(g, l.join(" "), W / 2, (284 + i * 21) * u, W - 40 * u, 18 * u, "#7ff0c0", 900, true));
    else fit(g, row, W / 2, 295 * u, W - 40 * u, 22 * u, "#7ff0c0", 900, true);
    fit(g, "Còn hạn?", 82 * u, 354 * u, 130 * u, 21 * u, "#55696e", 800);
    round(g, 158 * u, 336 * u, 76 * u, 36 * u, 18 * u, s.ok ? "#22c99a" : "#aab8bb");
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc((s.ok ? 216 : 176) * u, 354 * u, 15 * u, 0, 7);
    g.fill();
    fit(g, s.ok ? "Đúng" : "Sai", 272 * u, 354 * u, 60 * u, 20 * u, "#10323a");
    chip("lôgic", 196 * u, 386 * u, "#b9f1dd");
  }
  const paint = () => {
    card.redraw(draw);
    ctx.save.card = { name: s.name, face: s.face, age: s.age, ok: s.ok, height: s.height };
    ctx.persist();
  };
  const y = (py) => CARD.y + CARD.h / 2 - (py / 400) * CARD.h, x = (px) => (px / 310 - 0.5) * CARD.w;
  function change(key, fn, text) {
    if (guest) return say("Gõ tên khớp mã ở trên đi!");
    fn();
    ctx.hint(false);
    snd(key === "ok" ? (s.ok ? "on" : "off") : "pop");
    squash(card, 0.06);
    touched.add(key);
    paint();
    say(text());
    check();
  }
  const hots = [
    ctx.hot({ label: "Ảnh trên thẻ: chạm để đổi", key: "face", at: [x(68), y(114), 0.1], w: 1.1, h: 1.1,
      tap: () => change("face", () => (s.face = (s.face + 1) % FACES.length), () => "Ảnh: dữ liệu đa phương tiện.") }),
    ctx.hot({ label: "Tuổi trên thẻ: chạm để tăng", key: "age", at: [x(222), y(80), 0.1], w: 1.4, h: 0.62,
      tap: () => change("age", () => (s.age = s.age >= 18 ? 14 : s.age + 1), () => `Tuổi ${s.age}: số nguyên.`) }),
    ctx.hot({ label: "Chiều cao trên thẻ: chạm để tăng", key: "cao", at: [x(222), y(170), 0.1], w: 1.4, h: 0.62,
      tap: () => change("cao", () => (s.height = s.height >= 1.85 ? 1.45 : Math.round((s.height + 0.04) * 100) / 100), () => "Cao có phần lẻ: số thực.") }),
    ctx.hot({ label: "Công tắc còn hạn: chạm để bật tắt", key: "ok", at: [x(196), y(354), 0.1], w: 1.3, h: 0.7,
      tap: () => change("ok", () => (s.ok = !s.ok), () => `${s.ok ? "Đúng" : "Sai"}: dữ liệu lôgic.`) }),
  ];
  async function check() {
    if (guest) {
      if (solved || secretOf(s.name) !== guest) return;
      solved = true;
      paint();
      spark(0, CARD.y + 1, 0.5);
      say(`Giải được rồi! Là “${s.name.trim()}”.`);
      return ctx.done();
    }
    if (finished || s.name.trim().length < 2 || !touched.size) return;
    finished = true;
    const alive = ctx.token();
    await wait(1200);
    if (!alive()) return;
    spark(0, CARD.y + 1.6, 0.5);
    say("Thẻ xong! Khoe với bạn đi.");
    ctx.done();
  }
  input.addEventListener("input", () => {
    if (!group.parent.visible) return;
    s.name = input.value.normalize("NFC");
    paint();
    snd("tick");
    ctx.hint(false);
    const list = chars(s.name);
    if (list.length) say(`Chữ “${list.at(-1) === " " ? "dấu cách" : list.at(-1)}” có mã ${code(list.at(-1))}.`);
    check();
  });
  $("#namef").addEventListener("submit", (e) => { e.preventDefault(); input.blur(); });

  return {
    title: "Thẻ của em",
    intro: guest ? "Giải mã tên trên thẻ. Gõ thử!" : "Gõ tên. Máy đổi nó thành số.",
    box: (tall) => (tall ? BOX8 : [-1.75, -0.15, 0, 1.75, 4.55, 0]),
    hots,
    card: s,
    guest,
    enter() {
      finished = false; solved = false; touched = new Set();
      if (guest) s.name = "";
      else if (ctx.save.card) Object.assign(s, ctx.save.card);
      input.value = s.name;
      ctx.namef.hidden = false;
      paint();
      card.position.y = -1.6;
      sheet.position.y = -CARD.y - 1.6;
      snd("printer");
      tween(900, (k) => { card.position.y = -1.6 + (CARD.y + 1.6) * k; sheet.position.y = card.position.y - CARD.y; }, ease.out);
      ctx.share?.();
    },
    print: () => { snd("printer"); card.position.y = CARD.y - 1.9; tween(1600, (k) => { card.position.y = CARD.y - 1.9 * (1 - k); sheet.position.y = card.position.y - CARD.y; }); },
    demo: { name: (t) => { input.value = t; input.dispatchEvent(new Event("input")); } },
    get state() { return { ...s, finished, solved }; },
  };
}
