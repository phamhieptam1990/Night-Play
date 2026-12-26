/* Cảnh 2: máy đầu thiếu dấu ) thì cửa sập xuống, không dòng nào chạy. Chạm dấu ngoặc rơi để dán vào. */
import { base, mesh } from "../core/fn-room.js";
import { textCrate, fly, tween, puffs, squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchLamp } from "../core/bench-lamp.js";

const FLOOR = [1.35, 0.3, 0.7], SLOT = [0.62, 1.05, 0.5];

export function parenScene(env) {
  const s = base(env, { w: 4.4, z0: -1.2, z1: 1.4, wall: 3.5 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 2.75, z: -0.9, w: 3, h: 1.1 });
  const body = mesh(mat, (b) => {
    b.box(-0.45, 0.85, -0.1, 2.3, 1.6, 0.9, "#ff9f43", { r: 0.2 });
    b.box(-0.75, 0.95, 0.36, 1.35, 0.95, 0.06, "#12353d", { r: 0.1 });
    for (const x of [-1.25, 0.35]) b.cyl(x, 0.07, 0.1, 0.16, 0.2, 0.14, "#1d3a42");
    b.cyl(-1.2, 1.85, -0.2, 0.12, 0.12, 0.5, "#31535c");
    b.box(0.45, 1.05, 0.36, 0.34, 0.62, 0.06, "#c5dbd8", { r: 0.08 });
  });
  s.group.add(body);
  /* cửa chắn: sập xuống khi lỗi cú pháp */
  const gate = mesh(mat, (b) => {
    for (let i = 0; i < 4; i++) b.box(-0.75, i * 0.24, 0, 1.45, 0.2, 0.08, i % 2 ? "#ffd23f" : "#1d3a42", { r: 0.02 });
  });
  gate.position.set(0, 1.9, 0.46);
  gate.visible = false;
  s.group.add(gate);
  const piece = textCrate(mat, ")", { w: 0.5, h: 0.66, color: "#fff3b0" });
  s.group.add(piece);
  const lamp = benchLamp(0.66);
  lamp.position.set(1.55, 1.75, 0);
  s.group.add(lamp);
  const smoke = puffs(s.group, "#6b7b85");
  const hot = { key: "ngoac", label: "Dấu ngoặc", at: [...FLOOR], size: 0.8, hint: true, tap: () => env.change("k", env.p().k ? "" : ")") };
  s.hots.push(hot);
  benchBox(s, [-2.0, -0.15, -0.7, 2.05, 3.45, 0.95]);
  s.view = { yaw: 0.06, pitch: 0.24 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    screen.show("");
    lamp.set("off");
    gate.visible = false;
    const to = p.k ? SLOT : FLOOR;
    hot.at.splice(0, 3, ...to);
    piece.rotation.z = p.k ? 0 : -1.1;
    if (piece.userData.put === undefined) piece.position.set(...to);
    else if (piece.userData.put !== p.k) fly(piece, to, 420, 0.5);
    piece.userData.put = p.k;
  };
  s.run = async (p, res, me) => {
    s.set(p);
    sfx.clack(1);
    await env.wait(200);
    if (!env.live(me)) return null;
    if (res.error) {
      gate.visible = true;
      await tween(380, (k) => { gate.position.y = 1.9 - 1.35 * k; });
      if (!env.live(me)) return null;
      smoke(-1.2, 2.2, 0);
      screen.show("SyntaxError\ndòng 2", { bad: true, title: "không chạy được" });
      lamp.set("bad");
      sfx.off();
      document.getElementById("code").classList.add("err");
      env.line(res.errorInfo.line);
      return { ok: false, cap: "Không nổ máy: dòng 1 cũng chưa in. Dán ) vào!", out: `<span class="err">SyntaxError</span>` };
    }
    const lines = res.output.trim().split("\n");
    for (let i = 0; i < lines.length; i++) {
      env.line(i);
      screen.show(lines.slice(0, i + 1).join("\n"));
      squash(screen.group, 0.1);
      sfx.tick();
      await env.wait(420);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    lamp.set("ok");
    return { ok: true, cap: "Đủ ngoặc: cả hai dòng đều chạy." };
  };
  return s;
}
