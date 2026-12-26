/* Khung một cảnh hạt chữ cho startTrain(): nền, một hay nhiều dây hạt, biển chữ, đóng khung theo màn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit } from "./kit-nha-may.js";
import { makeBeads } from "./train-beads.js";
import { beadWorld } from "./train-beads-world.js";

export const narrow = () => innerHeight > innerWidth && innerWidth < 700;

/* o: { kind, top: chừa phía trên hàng hạt, min: bề ngang tối thiểu nửa khung, per: [máy hẹp, máy rộng] } */
export function beadScene(env, o = {}) {
  const group = new THREE.Group();
  group.visible = false;
  env.scene.add(group);
  beadWorld(group, env.mat, o.kind);
  const strings = [], items = [], extras = [];
  let board = null, shape = "", top = o.top ?? 1.2;

  const s = {
    group, strings, hots: [], view: { yaw: 0, pitch: 0.2 }, box: [-3, -0.4, -0.5, 3, 4, 0.6],
    add(x) { items.push(x); return x; },
    string(opt = {}) {
      const str = makeBeads(group, env.mat, { maxPer: (opt.per || o.per || [6, 12])[narrow() ? 0 : 1], ...opt });
      str.per2 = opt.per;
      strings.push(str);
      return str;
    },
    /* biển treo trên cùng: set(chữ, nền) */
    board(w = 4.2, h = 0.7) {
      if (board) return board;
      const m = panel(w, h, null, { px: 150 });
      group.add(m);
      board = {
        mesh: m,
        set(text, bg = "#0b3f73", ink = "#ffffff") {
          m.visible = !!text;
          if (text) m.redraw((c, W, H) => { round(c, 3, 3, W - 6, H - 6, 30, bg); fit(c, text, W / 2, H / 2 + 3, W - 40, H * 0.6, ink, 900, true); });
        },
      };
      board.set("");
      return board;
    },
    /* vật thêm của bài: f() trả [x0, y0, x1, y1] để tính khung */
    include(f) { extras.push(f); },
    fit() {
      const all = [...strings.filter((t) => t.n).map((t) => t.bounds()), ...extras.map((f) => f())];
      const half = Math.max(o.min || 2.6, ...all.map((b) => Math.max(-b[0], b[2])));
      const low = Math.min(-0.25, ...all.map((b) => b[1])), high = Math.max(1, ...all.map((b) => b[3])) + top;
      if (board) board.mesh.position.set(0, high - 0.45, 0);
      /* máy dọc thấp: nút ▶ thò xuống dưới khối mã, chừa thêm phía trên biển */
      const run = document.getElementById("runb"), pad = run && !run.hidden && innerHeight < 620 && narrow() ? 0.8 : 0;
      s.box = [-half, low, -0.4, half, high + pad, 0.55];
    },
    layout() {
      const key = String(narrow());
      if (key !== shape) {
        shape = key;
        strings.forEach((t) => t.max((t.per2 || o.per || [6, 12])[narrow() ? 0 : 1]));
      }
      s.fit();
    },
    tick(dt, t) { items.forEach((i) => i.tick(dt, t)); },
  };
  return s;
}
