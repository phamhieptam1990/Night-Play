/* Khung chung một cảnh ga tàu: nền, đoàn tàu, mũi tên, robot, cột tín hiệu, biển chữ; chạy mã theo từng bước vết. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit } from "./kit-nha-may.js";
import { makeRobot } from "./garden-robot.js";
import { scenery, signal } from "./train-world.js";
import { makeTrain, makePointer } from "./train.js";
import { el } from "./ui.js";

/* o: { slots, top (chiều cao khung), maxPer } */
export function trainScene(env, o = {}) {
  const group = new THREE.Group();
  group.visible = false;
  env.scene.add(group);
  scenery(group, env.mat);
  const train = makeTrain(group, env.mat, env.reduce, { slots: o.slots || 4 });
  const pointer = makePointer(group);
  const items = [{ tick: (dt, t) => pointer.tick(dt, t) }];
  let shape = "", robot = null, lamp = null, board = null, slots = o.slots || 4, extra = null;

  const s = {
    group, train, pointer, hots: [], view: { yaw: 0.04, pitch: 0.36 }, top: o.top || 1.9, box: null,
    add(x) { items.push(x); return x; },
    robot() {
      if (robot) return robot;
      robot = makeRobot(group, env.mat, env.reduce);
      robot.group.scale.setScalar(0.56);
      items.push({ tick: (dt) => robot.tick(dt) });
      return robot;
    },
    /* robot đứng trước toa i */
    walkTo(i) { const p = train.spot(i); s.robot().go(p[0] + 0.78, p[2] + 1.0, { dur: 0.32, arc: 0.4 }); },
    lamp() {
      if (!lamp) {
        lamp = signal(group, env.mat);
        items.push({ tick: (dt, t) => lamp.tick(t) });
        place();
      }
      return lamp;
    },
    /* biển gỗ treo phía trên tàu: set(chữ, màu nền) */
    board(w = 3.4, h = 0.66) {
      if (board) return board;
      const m = panel(w, h, null, { px: 150 });
      group.add(m);
      board = {
        mesh: m,
        set(text, bg = "#0b4666", ink = "#ffffff") {
          m.visible = !!text;
          if (text) m.redraw((c, W, H) => { round(c, 3, 3, W - 6, H - 6, 30, bg); fit(c, text, W / 2, H / 2 + 3, W - 44, H * 0.58, ink, 900); });
        },
      };
      board.set("");
      place();
      return board;
    },
    slots(n) { slots = n; shape = ""; s.layout(); },
    layout() {
      const portrait = innerHeight > innerWidth && innerWidth < 700;
      const key = `${slots}|${portrait}`;
      if (key !== shape) {
        shape = key;
        train.layout(slots, portrait ? 5 : 8);
        place();
        extra?.();
      }
    },
    onLayout(f) { extra = f; f(); },
    tick(dt, t) { items.forEach((i) => i.tick(dt, t)); },
  };
  function place() {
    const b = train.box(s.top);
    /* điện thoại dọc: cột đèn đứng sau đầu tàu để không tốn thêm bề ngang */
    if (lamp) lamp.group.position.set(b[0] + 0.25, 0, -0.75);
    if (board) board.mesh.position.set((b[0] + b[3]) / 2, b[4] - 0.3, b[2]);
    s.box = b;
  }
  s.setTop = (v) => { s.top = v; place(); };
  place();
  return s;
}

/* đi từng bước của vết chạy: tô dòng, gọi fn(bước) rồi chờ; trả false nếu bị ngắt (đổi mã, đổi cảnh) */
export async function walk(env, me, trace, fn) {
  for (const st of trace) {
    if (!env.live(me)) return false;
    env.line(st.line);
    const ms = (await fn(st)) ?? 260;
    await env.wait(ms);
  }
  if (!env.live(me)) return false;
  env.line(-1);
  return true;
}

/* hàng nút chữ dưới đáy: list = [[khoá, chữ, nhãn đọc]] */
export function picks(env, label, list, tap) {
  const all = list.map(([k, text, aria]) => el("button", { type: "button", class: "pick", "data-k": k, text, "aria-label": aria || text, on: { click: () => tap(k) } }));
  const box = el("div", { class: "picks", role: "group", "aria-label": label }, all);
  box.buttons = Object.fromEntries(list.map(([k], i) => [k, all[i]]));
  return box;
}
