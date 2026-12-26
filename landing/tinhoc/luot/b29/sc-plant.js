/* Cảnh 6: chọn một con bọ gài vào máy tốt rồi gửi bạn. Mở link: bạn đoán dòng nào có bọ. */
import { base, mesh, chips, fnTag } from "../core/fn-room.js";
import { fly, squash, puffs } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchLamp } from "../core/bench-lamp.js";
import { benchBug } from "../core/bench-bug.js";
import { PLANTS } from "./levels.js";

const HOME = [1.35, 0, 0.75], INSIDE = [-0.45, 1.6, 0.15];
const SAY = [
  "Máy tốt: in Tổng: 6.",
  "Bọ cú pháp: chưa dòng nào chạy.",
  "Bọ tên lạ: S chưa được gán, NameError.",
  "Bọ chia 0: dừng ngay dòng 2.",
  "Bọ chỉ số: ds[3] không có, IndexError.",
  "Bọ logic: không kêu, mà tổng chỉ ra 5.",
  "Bọ sai kiểu: chữ không cộng số, TypeError.",
];

export function plantScene(env) {
  const s = base(env, { w: 4.4, z0: -1.2, z1: 1.3, wall: 3.6 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 2.8, z: -0.9, w: 3.3, h: 1.05 });
  s.group.add(mesh(mat, (b) => {
    b.box(-0.45, 0.82, -0.2, 2.2, 1.5, 0.9, "#ffc233", { r: 0.2 });
    b.box(-0.45, 0.78, 0.26, 1.5, 0.8, 0.06, "#12353d", { r: 0.12 });
    b.cyl(-0.45, 1.66, -0.2, 0.55, 0.36, 0.18, "#e9f4f2", { seg: 18 });
    for (const x of [-1.25, 0.35]) b.cyl(x, 0.07, 0, 0.14, 0.18, 0.14, "#1d3a42");
  }));
  const bug = benchBug(mat);
  s.group.add(bug.group);
  s.add({ tick: (dt) => bug.tick(dt) });
  const lamp = benchLamp(0.66);
  lamp.position.set(1.45, 1.55, 0);
  s.group.add(lamp);
  const smoke = puffs(s.group, "#6b7b85");
  const face = fnTag(s.group, 0.3, "#0a4f46").move(-0.45, 0.78, 0.5);
  const dare = env.dare;
  let solved = false, put = null;
  if (dare) {
    const c = chips([0, 1, 2, 3, 4].map((i) => ({ k: "line" + (i + 1), text: "dòng " + (i + 1), on: () => {
      const ok = PLANTS[env.p().g].line === i;
      sfx[ok ? "win" : "off"]();
      c.press((k) => k === i);
      if (ok) { solved = true; env.say(`Tóm được bọ ở dòng ${i + 1}!`); env.done(); }
      else env.say(`Dòng ${i + 1} sạch. Chạy lại mà soi.`);
    } })), "Bọ ở dòng nào");
    s.tools = c.el;
  } else {
    const c = chips(PLANTS.slice(1).map((b, i) => ({ k: "bug" + (i + 1), text: b.chip, on: () => env.change("g", env.p().g === i + 1 ? 0 : i + 1) })), "Chọn bọ để gài");
    s.tools = c.el;
    s.press = (g) => c.press((i) => i + 1 === g);
  }
  benchBox(s, [-1.9, -0.15, -0.7, 1.95, 3.45, 1.0]);
  s.view = { yaw: 0.06, pitch: 0.26 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    s.press?.(p.g);
    screen.show("", { title: "màn hình" });
    lamp.set("off");
    const hidden = !!p.g;
    face.set(hidden ? "có bọ trong máy" : "máy tốt");
    const to = hidden ? INSIDE : HOME;
    if (put === null) bug.group.position.set(...to);
    else if (put !== hidden) fly(bug.group, to, 520, 0.8);
    put = hidden;
  };
  s.run = async (p, res, me) => {
    s.set(p);
    for (const st of res.trace) {
      env.line(st.line);
      await env.wait(res.trace.length > 7 ? 150 : 300);
      if (!env.live(me)) return null;
    }
    const name = res.error?.split(":")[0], good = res.output.trim() === "Tổng: 6" && !res.error;
    if (res.error) {
      document.getElementById("code").classList.add("err");
      env.line(res.errorInfo.line);
      screen.show(`${name}\ndòng ${res.errorInfo.lineNo}`, { bad: true, title: "máy báo lỗi" });
      smoke(-0.45, 1.9, 0.2);
      sfx.off();
    } else {
      screen.show(res.output.trim(), { bad: !good, title: good ? "in ra" : "cần Tổng: 6" });
      env.line(-1);
    }
    squash(screen.group, 0.1);
    lamp.set(good ? "ok" : "bad");
    const out = res.error ? `<span class="err">${name}</span>` : "in ra: " + res.output.trim();
    if (dare) return { ok: solved, cap: solved ? "Bọ đã lộ." : "Đọc kết quả rồi đoán: bọ ở dòng nào?", out };
    return { ok: !!p.g, share: !!p.g, cap: SAY[p.g] + (p.g ? " Gửi bạn tìm!" : " Gài một con bọ đi."), out };
  };
  return s;
}
