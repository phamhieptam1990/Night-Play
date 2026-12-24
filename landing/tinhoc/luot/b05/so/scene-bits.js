/* Cảnh dãy bit: hai hàng 1100 và 1010, máy chạy từng cột, mỗi cột một nốt, hàng dưới sáng dần kết quả. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow, label } from "../../core/fx.js";
import { OPS } from "../logic.js";
import { room, pets } from "./room.js";

const A = [1, 1, 0, 0], B = [1, 0, 1, 0], X = [-1.36, -0.39, 0.58, 1.55];
const ROW = { a: 5.35, b: 4.0, r: 1.85 };

function tile(ctx, x, y) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 160;
  const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.93, 0.93), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.position.set(x, y, -2.3);
  ctx.group.add(mesh);
  let pop = 0;
  ctx.tick((dt) => {
    pop = Math.max(0, pop - dt * 3);
    mesh.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.22);
  });
  return (v) => {
    g.clearRect(0, 0, 160, 160);
    g.fillStyle = v === null ? "#232b66" : v ? "#ffcf5c" : "#3b4690";
    g.beginPath(); g.roundRect(6, 6, 148, 148, 34); g.fill();
    g.font = "900 108px ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = v === null ? "#aef6ff" : v ? "#3a1d00" : "#fff";
    g.fillText(v === null ? "?" : v, 80, 88);
    tex.needsUpdate = true;
    pop = 1;
  };
}

function board(ctx) {
  room(ctx, { wall: "#4a4f96", floor: "#8a6a78", trim: "#353a78", seed: 9 });
  ctx.b.box(0.08, 3.6, -2.47, 4.45, 4.75, 0.08, "#20265c", { r: 0.2, glow: 0.3 });
  ctx.b.box(0.08, 2.92, -2.38, 4.1, 0.08, 0.05, "#dfe5ff", { glow: 0.8 });
  X.forEach((x, i) => { tile(ctx, x, ROW.a)(A[i]); tile(ctx, x, ROW.b)(B[i]); });
  const out = X.map((x) => tile(ctx, x, ROW.r));
  const col = glow(0x9ff3ff, 1, 0.55);
  col.scale.set(1.5, 5.6, 1);
  col.visible = false;
  ctx.group.add(col);
  let tag = null, job = 0;
  const name = (op) => {
    if (tag) ctx.group.remove(tag);
    tag = label(op, { size: 0.62, color: "#9ff3ff", halo: "rgba(10,10,45,1)" });
    tag.position.set(-1.55, 2.92, -2.0);
    ctx.group.add(tag);
  };
  const cheer = pets(ctx, { bit: [-1.75, 0, -0.6], cat: [1.65, 0, -0.8], k: 0.66 });
  function rest() {
    job++;
    ctx.stopTimers();
    col.visible = false;
    out.forEach((t) => t(null));
    name("?");
  }
  function run(op, say, done) {
    rest();
    name(op);
    const me = job;
    let text = "";
    X.forEach((x, i) => ctx.later(250 + i * 620, () => {
      if (me !== job) return;
      const v = OPS[op](A[i], B[i]);
      text += v;
      col.visible = true;
      col.position.set(x, 3.6, -2.2);
      out[i](v);
      ctx.sound.note(v ? 6 + i : i);
      say?.(`Cột ${i + 1}: ${A[i]} ${op} ${B[i]} = ${v}`);
    }));
    ctx.later(250 + 4 * 620, () => {
      if (me !== job) return;
      col.visible = false;
      cheer();
      say?.(`1100 ${op} 1010 = ${text}`);
      done?.();
    });
  }
  return { rest, run, box: [-2.1, 0.2, -2.4, 2.25, 5.95, -2.0], view: { yaw: 0.03, pitch: 0.14 } };
}

export function bitsScene(ctx) {
  const s = board(ctx);
  return { box: s.box, view: s.view, spots: [], set(op, o = {}) { if (op) s.run(op, o.say); else s.rest(); }, why() {} };
}
export function exam3Scene(ctx) {
  const s = board(ctx);
  return { box: s.box, view: s.view, spots: [], set: s.rest, run: (done) => s.run("XOR", null, done) };
}
