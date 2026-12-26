/* Cảnh 4: print và phép tính, trồng đúng số cây. Cảnh 5: SyntaxError. Cảnh 6: chú thích #. Cảnh 7: bài chào của robot. */
import { el } from "../core/ui.js";
import { scene, makeBed, tag } from "../core/garden-io-scene.js";
import { makeCard, makeSprouts } from "../core/garden-io-props.js";
import { typed } from "../core/garden-io-ask.js";

export function mathScene(env) {
  const s = scene(env, { seed: 119, front: 1.6, robot: 0.7 }), board = s.board, { sfx } = env;
  const flowers = s.add(makeSprouts(s.group, env.mat, env.reduce, { z: 0.55, w: 2.5, d: 1.5 }));
  s.home(-1.62, -0.4);
  const seen = new Set();
  s.set = (p) => { flowers.clear(); board.set({ head: `print(${p.e.startsWith('"') ? "chữ, 3+7" : p.e})`, lines: ["?"], big: 150 }); };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(0);
    const out = res.output.trim(), last = out.split(" ").pop(), real = out.includes(".") && !p.e.startsWith('"');
    sfx.roll(2);
    await env.wait(450);
    if (!env.live(me)) return null;
    s.robot.cheer();
    flowers.grow(Number(last));
    const kind = real ? "số thực (float)" : "số nguyên (int)";
    board.set({ head: kind, lines: [out], tone: "good", big: 170 });
    sfx.yes();
    await env.wait(800);
    if (!env.live(me)) return null;
    env.line(-1);
    seen.add(p.e);
    const ok = seen.has("5 + 2*7") && (seen.has("5/2") || seen.has("4/2"));
    const cap = {
      "5 + 2*7": "Nhân trước: 2*7 = 14, rồi 5 + 14 = 19.", "5/2": "5/2 = 2.5: hai cây rưỡi!", "4/2": "4/2 ra 2.0: phép / luôn cho số thực.",
      "12 + 1.5": "Cộng với số thực ra số thực: 13.5.",
    }[p.e] || "print() in chữ, rồi một dấu cách, rồi kết quả 10.";
    return { ok, cap: ok ? cap : cap + (seen.has("5 + 2*7") ? " Thử phép /." : " Thử 5 + 2*7.") };
  };
  return s;
}

const beds3 = (s, env, z = 0.55) => [-1.15, 0, 1.15].map((x, i) => {
  const bed = s.add(makeBed(s.group, env.mat, x, z, { w: 0.9, k: i, dat: 20, scale: 1.25 }));
  tag(s.group, 0.27).move(x + 0.2, -0.12, z + 0.5).set(`luống ${i + 1}`);
  return bed;
});

export function errorScene(env) {
  const s = scene(env, { seed: 123, front: 1.55, robot: 0.72 }), board = s.board, { sfx } = env;
  const beds = beds3(s, env);
  const flag = s.add(makeCard(s.group, env.mat, env.reduce, { w: 1.1, h: 0.4 }));
  s.home(-1.6, -0.45);
  let sawError = false;
  const dry = () => beds.forEach((b) => { b.set(20, true); b.hideNum(); });
  s.set = () => { dry(); flag.set(null); s.robot.home(); board.set({ head: "màn hình", lines: ["▌"] }); };
  s.run = async (p, res, me) => {
    s.set(p);
    if (res.error) {
      sawError = true;
      const line = res.errorInfo.line;
      env.line(line);
      s.robot.go(-0.75, -0.35, { arc: 0.5 });
      sfx.bump();
      board.set({ head: "SyntaxError", lines: [`dòng ${line + 1} viết sai`, "chưa dòng nào chạy"], tone: "bad" });
      flag.set(`✕ dòng ${line + 1}`, "bad").put(-0.55, 1.0, 0.1);
      sfx.no();
      return { ok: false, out: "", cap: `Máy chỉ đúng dòng ${line + 1}: SyntaxError. Cả bài chưa chạy.` };
    }
    const lines = res.output.trim().split("\n");
    for (let i = 0; i < 3; i++) {
      env.line(i);
      s.robot.go([-1.15, 0, 1.15][i], 0.1, { arc: 0.4 });
      await env.wait(330);
      if (!env.live(me)) return null;
      beds[i].set(60);
      beds[i].hideNum();
      s.spray.at([-1.15, 0, 1.15][i], 0.75, 0.55);
      sfx.water(i);
      board.set({ head: "chạy được", lines: lines.slice(0, i + 1), tone: "good", big: 84 });
      await env.wait(350);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    return { ok: sawError, cap: sawError ? "Viết đúng quy tắc là chạy đủ ba dòng." : "Chạy được. Giờ rút, nhét mảnh cho sai xem." };
  };
  return s;
}

export function commentScene(env) {
  const s = scene(env, { seed: 127, front: 1.55, robot: 0.72 }), board = s.board, { sfx } = env;
  const beds = beds3(s, env);
  const skip = [0, 1, 2].map(() => s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.62, h: 0.36 })));
  s.home(-1.6, -0.45);
  const X = [-1.15, 0, 1.15];
  s.set = (p) => {
    beds.forEach((b) => { b.set(20, true); b.hideNum(); });
    skip.forEach((c, i) => (p["c" + i] ? c.set("# bỏ", "none").put(X[i], 0.95, 0.55) : c.set(null)));
    s.robot.home();
    board.set({ head: "màn hình", lines: ["▌"] });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const out = [];
    for (let i = 0; i < 3; i++) {
      if (p["c" + i]) continue;
      env.line(i);
      s.robot.go(X[i], 0.1, { arc: 0.5 });
      await env.wait(360);
      if (!env.live(me)) return null;
      beds[i].set(60);
      beds[i].hideNum();
      s.spray.at(X[i], 0.75, 0.55);
      sfx.water(i);
      out.push(`Tưới luống ${i + 1}`);
      board.set({ head: "in ra", lines: [...out], tone: "good", big: 84 });
      await env.wait(360);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    const off = [0, 1, 2].filter((i) => p["c" + i]).map((i) => i + 1);
    if (!off.length) return { ok: false, cap: "Cả ba luống được tưới. Thêm # trước một dòng." };
    if (off.length === 3) board.set({ head: "không in gì", lines: ["(trống)"] });
    return { ok: true, cap: `Dòng có # bị bỏ qua: luống ${off.join(", ")} vẫn khô. Đó là chú thích.` };
  };
  return s;
}

export function helloScene(env) {
  const s = scene(env, { seed: 131, front: 1.5, robot: 1.05, board: { y: 1.15, h: 1.25 } }), board = s.board, { sfx } = env;
  const left = s.add(makeSprouts(s.group, env.mat, env.reduce, { x: -1.15, z: 0.55, w: 0.9, d: 1.2 }));
  const right = s.add(makeSprouts(s.group, env.mat, env.reduce, { x: 1.15, z: 0.55, w: 0.9, d: 1.2 }));
  s.home(0.3, 0.6);
  s.card = null;
  const clean = (v) => v.slice(1, -1);
  const custom = () => typed("Tên của bạn", (v) => env.change("ten", `"${v}"`));
  s.tools = el("div", { class: "io-row" }, [el("button", { type: "button", class: "io-chip alt", "data-k": "type", text: "✎ Gõ tên", on: { click: custom } })]);
  let words = [];
  s.set = () => { s.card = null; left.clear(); right.clear(); board.set({ head: "robot chờ bài chào", lines: ["▌"] }); };
  s.demo = () => {
    board.set({ head: "robot chào", lines: words, tone: "good", big: 120 });
    left.grow(8); right.grow(8); s.robot.cheer(); sfx.done();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const lines = res.output.trim().split("\n");
    words = lines;
    for (let i = 0; i < 2; i++) {
      env.line(i + 1);
      board.set({ head: "robot chào", lines: lines.slice(0, i + 1), tone: "good", big: 120 });
      sfx.flag(i + 1);
      s.robot.cheer();
      (i ? right : left).grow(8);
      await env.wait(700);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    s.card = {
      button: "Khoe bài chào", file: "robot-chao", alt: "Ảnh dọc robot chào", footer: "Tưới đi, robot · Tin học 10",
      lines: [`${clean(p.loi)} ${clean(p.ten)}`, "Viết bằng Python"], title: "Robot chào bạn",
      text: "Bạn mở link sẽ soạn được bài chào của robot. Link không chứa tên ai.",
    };
    return { ok: true, cap: `${lines[0]}! Chương trình đầu tiên của bạn đã chạy.` };
  };
  return s;
}
