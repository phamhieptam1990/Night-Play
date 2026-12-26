/* Cảnh 3: cắm cờ vào một dòng; chạy tới cờ thì máy đứng hình, soi được diem. Bấm chạy lần nữa để đi tiếp. */
import { base, mesh } from "../core/fn-room.js";
import { tween } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchFlag, benchProbe } from "../core/bench-flag.js";
import { run } from "../core/py.js";
import { SHORT, callOf, FLAG_LINES } from "./levels.js";

const AT = [null, -0.9, 0.2, 1.3];

export function flagScene(env) {
  const s = base(env, { w: 4.5, z0: -1.2, z1: 1.3, wall: 3.9 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 3.2, z: -0.9, w: 3.3, h: 0.95 });
  s.group.add(mesh(mat, (b) => {
    b.box(0, 0.14, 0.45, 3.9, 0.14, 0.6, "#2f8f86", { r: 0.05 });
    for (let i = 1; i <= 3; i++) b.box(AT[i], 0.24, 0.45, 0.72, 0.1, 0.56, "#e9f4f2", { r: 0.03 });
  }));
  const car = mesh(mat, (b) => {
    b.box(0, 0.32, 0, 0.56, 0.4, 0.4, "#ff9f43", { r: 0.12 });
    b.ball(-0.11, 0.38, 0.21, 0.05, "#ffffff", { glow: 1 }); b.ball(0.11, 0.38, 0.21, 0.05, "#ffffff", { glow: 1 });
    for (const x of [-0.18, 0.18]) b.cyl(x, 0.08, 0.21, 0.08, 0.08, 0.06, "#1d3a42", { rx: Math.PI / 2 });
  });
  s.group.add(car);
  const flag = benchFlag(mat);
  s.group.add(flag.group);
  s.add(flag);
  const probe = benchProbe(s.group, { y: 2.12, z: -0.3, w: 2.7, h: 1.05 });
  let paused = null;
  benchBox(s, [-1.95, -0.1, -0.7, 1.95, 3.75, 0.9]);
  s.view = { yaw: 0.03, pitch: 0.26 };
  const flagged = (p) => [1, 2, 3].filter((i) => p[FLAG_LINES[i].f]);
  const paint = (p) => (document.getElementById("code").dataset.flags = flagged(p).map((i) => "f" + i).join(" "));
  s.set = (p) => {
    paused = null;
    document.getElementById("code").classList.remove("err");
    paint(p);
    screen.show("loai(8)", { title: "đang thử" });
    probe.show(null);
    car.position.set(-1.65, 0.24, 0.45);
    const at = flagged(p)[0];
    if (at) flag.plant([AT[at] + 0.3, 0.28, 0.2]); else flag.hide();
  };
  const drive = (x) => { const from = car.position.x; return tween(320, (k) => { car.position.x = from + (x - from) * k; }); };
  s.run = async (p, _, me) => {
    const key = flagged(p).join(""), res = run(callOf(SHORT, 8), { host: {} });
    let from = 0;
    if (paused && paused.key === key) from = paused.i;
    else s.set(p);
    probe.show(null);
    for (let i = from; i < res.trace.length; i++) {
      const st = res.trace[i];
      env.line(st.line);
      if (st.line >= 1 && st.line <= 3) await drive(AT[st.line]);
      else await env.wait(260);
      if (!env.live(me)) return null;
      if ([1, 3].includes(st.line) && flagged(p).includes(st.line) && !(paused && paused.i === i + 1)) {
        paused = { key, i: i + 1 };
        probe.show(st.line === 1 ? [`diem = ${st.vars.diem}`, "8 > 8 : Sai"] : [`diem = ${st.vars.diem}`, "đã lọt qua if"]);
        screen.show("đứng ở cờ", { title: "máy đứng hình" });
        sfx.clack(1);
        const cap = st.line === 1 ? "Máy đứng: 8 > 8 là Sai. Thủ phạm đây!" : "Sao 8 lại tới đây? Dòng if đã cho Sai.";
        return { ok: true, cap, out: "▶ chạy tiếp" };
      }
    }
    paused = null;
    env.line(-1);
    const got = res.output.trim();
    screen.show(`loai(8): ${got}\nmong: Giỏi`, { bad: true, title: "chạy hết" });
    sfx.off();
    const cap = !key ? "Chạy vèo qua, chẳng soi được gì." : flagged(p).every((i) => i === 2) ? "Cờ không bị chạm: dòng đó không chạy!" : "Chạy hết rồi: ra Chưa giỏi.";
    return { ok: false, cap, out: "in ra: " + got };
  };
  return s;
}
