/* Lưu đồ vòng while dựng thành ba tấm biển: thoi hỏi, chữ nhật làm, mũi tên quay ngược; Bíp đứng ở khối đang chạy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { island, add, robotIn, sfx } from "../../b19/so/world.js";
import { mesh, tag } from "../../b19/world.js";

const flat = (color) => new THREE.MeshBasicMaterial({ color });

export function flowScene(ctx) {
  island(ctx, [-2.1, -0.9, 2.1, 1.0], 41);
  const card = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), flat(0xffffff)); m.position.set(x, y, 0); ctx.group.add(m); return m; };
  const diamond = new THREE.Group();
  diamond.position.set(-0.4, 3.35, 0);
  diamond.scale.y = 0.6;
  const face = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.16), flat(0xffffff));
  face.rotation.z = Math.PI / 4;
  diamond.add(face);
  ctx.group.add(diamond);
  const body = card(2.2, 0.95, -0.4, 1.55), out = card(1.05, 0.7, 1.5, 2.1);
  ctx.group.add(mesh(ctx.mat, (b) => {
    const line = (x0, y0, x1, y1) => {
      const L = Math.hypot(x1 - x0, y1 - y0);
      b.box((x0 + x1) / 2, (y0 + y1) / 2, -0.05, x1 === x0 ? 0.09 : L + 0.09, x1 === x0 ? L + 0.09 : 0.09, 0.08, "#24574a", { r: 0 });
    };
    const head = (x, y, rz) => b.cone(x, y, -0.02, 0.15, 0.27, "#24574a", { rz, seg: 8 });
    line(-0.4, 2.7, -0.4, 2.2); head(-0.4, 2.14, Math.PI);
    line(0.65, 3.35, 1.5, 3.35); line(1.5, 3.35, 1.5, 2.65); head(1.5, 2.6, Math.PI);
    line(-0.4, 1.07, -0.4, 0.7); line(-0.4, 0.7, -1.8, 0.7); line(-1.8, 0.7, -1.8, 3.35); line(-1.8, 3.35, -1.68, 3.35);
    head(-1.6, 3.35, -Math.PI / 2);
  }));
  const word = (text, x, y, size = 0.34) => tag(ctx.group, size, "#10332c").move(x, y, 0.2).set(text);
  word("k < 20 ?", -0.4, 3.35, 0.36); word("S = S + k", -0.4, 1.75, 0.34); word("k = k + 7", -0.4, 1.35, 0.34); word("in S", 1.5, 2.1, 0.36);
  word("đúng", 0.05, 2.45, 0.28); word("sai", 1.1, 3.62, 0.28);
  const now = tag(ctx.group, 0.36, "#7a2f00").move(0.1, 4.45, 0.2);
  const bip = robotIn(ctx, 1.35, 1.0, 0.3, 0.8);
  const AT = { ask: [0.95, 3.75], body: [1.25, 1.1], out: [1.75, 0.9] }, goal = new THREE.Vector3();
  let first = true;
  ctx.tick((dt) => bip.group.position.lerp(goal, ctx.reduce ? 1 : Math.min(1, dt * 8)));
  const nodes = { ask: face, body, out };
  return {
    box: [-2.05, -0.4, -0.3, 2.15, 4.7, 0.8], view: { yaw: 0.03, pitch: 0.18 },
    set(st, o = {}) {
      for (const k in nodes) nodes[k].material.color.set(k === st.node ? 0xffd23f : 0xffffff);
      goal.set(AT[st.node][0], AT[st.node][1], 0.3);
      now.set(st.vars);
      if (o.instant || first) { bip.group.position.copy(goal); first = false; return; }
      sfx[st.node === "out" ? "done" : st.node === "body" ? "water" : "yes"](ctx);
    },
  };
}
