/* Trạm 6: bơm thùng lên từng bậc: bit, byte, KB, MB, GB. Từ byte trở lên, mỗi thùng nuốt 1024 thùng trước. */
import { built, panel, fit, tween, squash, puffs, round, ease } from "../core/kit-nha-may.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { screen } from "../b04/parts.js";

export const UNITS = [
  { name: "bit", line: "0 hoặc 1", color: "#ffd65a" }, { name: "byte", line: "= 8 bit", color: "#7fe0c4" },
  { name: "KB", line: "= 1024 byte", color: "#9fc4ff" }, { name: "MB", line: "= 1024 KB", color: "#ff9fb8" }, { name: "GB", line: "= 1024 MB", color: "#ffb36b" },
];
const SIZE = [0.75, 1.15, 1.6, 2.05, 2.55];

export function box3(mat, i) {
  const s = SIZE[i], g = new THREE.Group();
  g.add(built(mat, (b) => b.box(0, s / 2, 0, s, s, s * 0.7, UNITS[i].color, { r: s * 0.14 })));
  const face = panel(s * 0.9, s * 0.6, (c, W, H) => fit(c, UNITS[i].name, W / 2, H / 2, W * 0.86, H * 0.74, "#2a1a14"));
  face.position.set(0, s / 2, s * 0.36 + 0.01);
  g.add(face);
  return g;
}

export function station6(ctx) {
  const { mat, group, snd, say } = ctx;
  group.add(built(mat, (b) => b.cyl(0, 0.14, 0, 1.9, 2.05, 0.28, "#c99a4e", { seg: 34 })));
  const boxes = UNITS.map((u, i) => { const g = box3(mat, i); g.position.y = 0.28; group.add(g); return g; });
  const small = UNITS.map((u) => Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshBasicMaterial({ color: u.color }));
    m.visible = false;
    group.add(m);
    return m;
  }));
  const out = screen(4.2, 1.3), ladder = panel(4.6, 0.55, null, { px: 140 });
  group.add(out, ladder);
  const spark = puffs(group, "#ffe27a", 26);
  let k = 0, solved = false, busy = false;
  function paint() {
    boxes.forEach((g, i) => (g.visible = i === k));
    out.show([`1 ${UNITS[k].name}`, [UNITS[k].line, "#8a3f00"]]);
    out.pop();
    ladder.redraw((g, W, H) => UNITS.forEach((u, i) => {
      round(g, (i * W) / 5 + 5, 3, W / 5 - 10, H - 6, H / 2, i <= k ? u.color : "#2b1613");
      fit(g, u.name, (i + 0.5) * (W / 5), H / 2 + 2, W / 5 - 30, H * 0.64, i <= k ? "#2a1a14" : "#ffe6c8");
    }));
  }
  async function pump() {
    if (busy || k >= UNITS.length - 1) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), prev = k, n = k + 1;
    snd("pump", n);
    /* các thùng cũ bay vào thùng mới */
    small[prev].forEach((m, i) => {
      const a = (i / 6) * Math.PI * 2, from = new THREE.Vector3(Math.cos(a) * 2.2, 1.6 + Math.sin(a) * 1.3, 0.8);
      m.visible = true;
      tween(520, (e) => m.position.lerpVectors(from, new THREE.Vector3(0, 1.2, 0), e), ease.io).then(() => (m.visible = false));
    });
    k = n;
    paint();
    const g = boxes[k], from = SIZE[prev] / SIZE[k];
    await tween(560, (e) => g.scale.setScalar(from + (1 - from) * e), ease.back);
    busy = false;
    if (!alive()) return;
    spark(0, SIZE[k] + 0.4, 0.8);
    say(k === 1 ? "8 bit gộp lại là 1 byte." : `1 ${UNITS[k].name} nuốt 1024 ${UNITS[k - 1].name}.`);
    buttons();
    if (!solved && k === UNITS.length - 1) { solved = true; say("Từ byte trở lên, mỗi bậc gấp 1024!"); ctx.done(); }
  }
  function reset() {
    k = 0;
    boxes[0].scale.setScalar(1);
    snd("tick");
    paint();
    buttons();
    say("Xả hơi, về 1 bit.");
  }
  function buttons() {
    ctx.actions([{ key: "pump", text: k < 4 ? "Bơm" : "Đầy rồi", fn: pump }, { key: "drain", text: "Xả", fn: reset }]);
  }
  const hot = ctx.hot({ label: "Cái thùng: chạm để bơm lên bậc kế", key: "box", at: [0, 1.5, 0.6], w: 2.6, h: 2.6, tap: () => pump() });
  return {
    title: "Bơm thùng đơn vị", intro: "Chạm cái thùng để bơm nó lên.",
    box: (t) => (t ? [-2.35, 0, 0.3, 2.35, 5.85, 0.3] : [-2.35, 0, 0.3, 7.0, 4.2, 0.3]),
    hots: [hot],
    layout(t) {
      out.position.set(t ? 0 : 4.7, t ? 4.9 : 2.7, 0);
      ladder.position.set(t ? 0 : 4.7, t ? 3.75 : 1.4, t ? 0 : 0.2);
    },
    enter() {
      k = 0; solved = false; busy = false;
      boxes[0].scale.setScalar(1);
      small.flat().forEach((m) => (m.visible = false));
      paint();
      buttons();
      hot.el.classList.add("hint");
    },
    demo: { pump, reset },
    get state() { return { k, unit: UNITS[k].name, busy, solved }; },
  };
}
