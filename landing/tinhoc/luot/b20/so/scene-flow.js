/* Lưu đồ vòng lặp dựng thành ba tấm biển: hình thoi hỏi, chữ nhật làm, mũi tên quay ngược; Bíp đứng ở khối đang chạy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { lawn, robotIn, sfx } from "./world.js";

const flat = (color) => new THREE.MeshBasicMaterial({ color });
const TEXT = { size: 0.5, color: "#10332c", halo: "rgba(255,255,255,0)" };

export function flowScene(ctx) {
  lawn(ctx, { y: 0, keep: 4.2, back: -9, seed: 19 });
  const b = ctx.b;
  const add = (geo, color, x, y, z = 0) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); ctx.group.add(m); return m; };
  /* hình thoi = hộp vuông xoay 45 độ rồi dẹt chiều cao */
  const diamond = new THREE.Group();
  diamond.position.set(-0.45, 4.35, 0);
  diamond.scale.y = 0.62;
  const face = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.2), flat(0xffffff));
  face.rotation.z = Math.PI / 4;
  diamond.add(face);
  ctx.group.add(diamond);
  const body = add(new THREE.BoxGeometry(2.3, 0.95, 0.2), 0xffffff, -0.45, 2.3);
  const out = add(new THREE.BoxGeometry(1.05, 0.75, 0.2), 0xffffff, 1.6, 2.9);
  ctx.label("Còn số?", -0.45, 4.35, 0.25, TEXT);
  ctx.label("tới ô i, tưới", -0.45, 2.3, 0.25, { ...TEXT, size: 0.4 });
  ctx.label("Xong", 1.6, 2.9, 0.25, { ...TEXT, size: 0.42 });
  const line = (x0, y0, x1, y1) => {
    const L = Math.hypot(x1 - x0, y1 - y0);
    b.box((x0 + x1) / 2, (y0 + y1) / 2, -0.05, x1 === x0 ? 0.09 : L + 0.09, x1 === x0 ? L + 0.09 : 0.09, 0.08, "#24574a", { r: 0 });
  };
  const head = (x, y, rz) => b.cone(x, y, -0.02, 0.15, 0.27, "#24574a", { rz, seg: 8 });
  line(-0.45, 3.65, -0.45, 2.95); head(-0.45, 2.9, Math.PI);
  line(0.65, 4.35, 1.6, 4.35); line(1.6, 4.35, 1.6, 3.45); head(1.6, 3.42, Math.PI);
  line(-0.45, 1.8, -0.45, 1.35); line(-0.45, 1.35, -1.95, 1.35); line(-1.95, 1.35, -1.95, 4.35); line(-1.95, 4.35, -1.75, 4.35);
  head(-1.66, 4.35, -Math.PI / 2);
  const say = { size: 0.38, color: "#10332c", halo: "rgba(255,255,255,1)" };
  ctx.label("còn", 0.08, 3.28, 0.2, say);
  ctx.label("hết", 1.15, 4.66, 0.2, say);
  const flowers = [0, 1, 2].map((i) => {
    const x = -1.3 + i * 1.3;
    b.cyl(x, 0.2, 0.55, 0.34, 0.27, 0.4, "#a86a45");
    ctx.label(`ô ${i}`, x, 0.2, 1.0, { ...say, size: 0.46 });
    return add(new THREE.SphereGeometry(0.3, 14, 10), 0xff5d8f, x, 0.65, 0.55);
  });
  const lift = new THREE.Group();
  ctx.group.add(lift);
  const bip = robotIn(ctx, lift, 0.62);
  bip.put(0.34, -0.26);
  const AT = { ask: [-1.35, 4.62, 0.2], body: [0.95, 2.05, 0.3], out: [1.6, 3.28, 0.1] }, goal = new THREE.Vector3(...AT.ask);
  const nodes = { ask: face, body, out };
  lift.position.copy(goal);
  ctx.tick((dt) => lift.position.lerp(goal, ctx.reduce ? 1 : Math.min(1, dt * 8)));
  return {
    box: [-2.2, 0, -0.3, 2.3, 5.3, 1.0], view: { yaw: 0.03, pitch: 0.2 },
    set(st, o = {}) {
      for (const k in nodes) nodes[k].material.color.set(k === st.node ? 0xffd23f : 0xffffff);
      goal.set(...AT[st.node]);
      flowers.forEach((f, i) => f.scale.setScalar(i < st.done ? 1 : 0.001));
      if (o.instant) { lift.position.copy(goal); return; }
      sfx.blip(ctx, st.node === "ask" ? 0 : st.node === "body" ? 1 : 2);
      if (st.node === "body") ctx.later(220, () => sfx.water(ctx, st.done));
      if (st.node === "out") sfx.done(ctx);
    },
  };
}
