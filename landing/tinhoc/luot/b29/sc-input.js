/* Cảnh 3: thẻ dữ liệu rơi vào phễu, bốn trạm (bốn dòng mã) sáng lần lượt; dòng nào hỏng thì khói ra ở đó. */
import { base, mesh, fnTag, chips } from "../core/fn-room.js";
import { textCrate, fly, puffs, squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchLamp } from "../core/bench-lamp.js";
import { run } from "../core/py.js";
import { INPUTS, INPUT_CODE } from "./levels.js";

const SMOKE = { ZeroDivisionError: "#d1123f", IndexError: "#7c4dff", ValueError: "#e07800" };
const WHY = {
  "7 2": "7 2 chạy trọn: ra 9 5 3.5.",
  "7 0": "n là 0: chia cho 0, ZeroDivisionError.",
  "7": "Chỉ một số: không có sline[1], IndexError.",
  "a 2": "'a' không đổi ra số: ValueError.",
};
const X = (i) => -1.35 + i * 0.9;

export function inputScene(env) {
  const s = base(env, { w: 4.4, z0: -1.2, z1: 1.2, wall: 3.9 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 3.05, z: -0.9, w: 3.3, h: 1.05 });
  s.group.add(mesh(mat, (b) => {
    b.box(0, 0.55, -0.1, 3.9, 0.7, 0.8, "#5ac8fa", { r: 0.14 });
    for (const x of [-1.7, 1.7]) b.cyl(x, 0.1, 0, 0.16, 0.2, 0.2, "#1d3a42");
    b.cyl(-1.35, 1.1, -0.05, 0.42, 0.2, 0.4, "#e9f4f2", { seg: 18 });
    for (let i = 0; i < 4; i++) b.box(X(i), 0.55, 0.32, 0.72, 0.56, 0.06, "#12353d", { r: 0.08 });
  }));
  const lamps = [0, 1, 2, 3].map((i) => {
    const l = benchLamp(0.46, false);
    l.position.set(X(i), 0.55, 0.37);
    s.group.add(l);
    fnTag(s.group, 0.24, "#123c34").set("dòng " + (i + 1)).move(X(i), 0.02, 0.6);
    return l;
  });
  const smoke = puffs(s.group, "#888888", 40), seen = new Set();
  const c = chips(INPUTS.map((v, i) => ({ k: "in" + i, text: v, cls: "mono", aria: "Nhập " + v, on: () => env.change("v", v) })), "Dữ liệu nhập");
  s.tools = c.el;
  benchBox(s, [-2.0, -0.15, -0.7, 2.0, 3.75, 0.7]);
  s.view = { yaw: 0.04, pitch: 0.24 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    s.bin.clear();
    screen.show("", { title: "màn hình" });
    lamps.forEach((l) => l.set("off"));
    c.press((i) => INPUTS[i] === p.v);
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const res = run(INPUT_CODE.join("\n"), { host: {}, inputs: [p.v] });
    const card = s.bin.make(p.v, [X(0), 2.25, 0.1], { color: "#ffe08a", w: 1.1, h: 0.56 });
    screen.show("Nhập m n: " + p.v);
    await env.wait(300);
    if (!env.live(me)) return null;
    await fly(card, [X(0), 1.1, 0], 420, 0.1);
    if (!env.live(me)) return null;
    s.bin.drop(card);
    const last = res.error ? res.errorInfo.line : 3;
    for (let i = 0; i <= last; i++) {
      env.line(i);
      const bad = res.error && i === last;
      lamps[i].set(bad ? "bad" : "ok");
      sfx[bad ? "off" : "tick"]();
      await env.wait(360);
      if (!env.live(me)) return null;
    }
    seen.add(p.v);
    const left = INPUTS.length - seen.size;
    let out = "in ra: " + res.output.replace("Nhập m n: ", "").trim();
    if (res.error) {
      const name = res.error.split(":")[0];
      smoke(X(last), 1.0, 0.45, SMOKE[name]);
      screen.show(`${name}\ndòng ${last + 1}`, { bad: true, title: "Nhập m n: " + p.v });
      document.getElementById("code").classList.add("err");
      out = `<span class="err">${name}</span>`;
    } else {
      screen.show(res.output.replace("Nhập m n: ", "").trim(), { title: "in ra" });
      squash(screen.group, 0.1);
      env.line(-1);
    }
    return { ok: !left, cap: WHY[p.v] + (left ? ` Còn ${left} kiểu nhập.` : ""), out };
  };
  return s;
}
