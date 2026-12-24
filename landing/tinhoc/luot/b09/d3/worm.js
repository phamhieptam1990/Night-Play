/* Sâu: ba chiếc điện thoại của bạn trong lớp. Con sâu bò từ máy em lan lần lượt sang từng máy; máy nào dính thì choáng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, rr, write, span, back, mix, clamp } from "./kit.js";
import { eyes, wormMini } from "./things.js";
import { label } from "../../core/fx.js";

const MATES = [["Khánh", "#8ff0d0", 0.35, 0.3, 1.1], ["Linh", "#ffd27a", 0.75, 1.25, -0.25], ["Tú", "#ffaed0", 1.55, 0.35, 0.6]];
const screen = (name, color, sick) => texture(160, 280, (g, w, h) => {
  rr(g, 0, 0, w, h, 26, sick ? "#c7b6e8" : color);
  g.strokeStyle = g.fillStyle = "#1d1747"; g.lineWidth = 9; g.lineCap = "round";
  for (const x of [52, 108]) {
    g.beginPath();
    if (sick) { g.moveTo(x - 13, 82); g.lineTo(x + 13, 108); g.moveTo(x + 13, 82); g.lineTo(x - 13, 108); g.stroke(); }
    else { g.arc(x, 96, 12, 0, 7); g.fill(); }
  }
  g.beginPath();
  if (sick) { g.moveTo(44, 160); for (let i = 1; i <= 4; i++) g.lineTo(44 + i * 18, i % 2 ? 144 : 160); } else g.arc(80, 138, 34, 0.25, Math.PI - 0.25);
  g.stroke();
  write(g, name, w / 2, 232, 40, "#1d1747");
});

export function worm({ group, mat, student }) {
  const phones = MATES.map(([name, color, x, y, z]) => {
    part(group, mat, (b) => {
      b.cyl(x, y / 2, z, 0.27, 0.34, y, "#57508f", { seg: 18, glow: 0.12 });
      b.cyl(x, y + 0.02, z, 0.32, 0.32, 0.06, "#8b7bd8", { seg: 18, glow: 0.3 });
    });
    const g = node(group, x, y + 0.6, z);
    g.rotation.y = 0.42;
    part(g, mat, (b) => b.box(0, 0, -0.06, 0.66, 1.1, 0.1, "#2a2358", { r: 0.045, glow: 0.2 }));
    const ok = screen(name, color, false), sick = screen(name, color, true);
    const face = plate(g, 0.56, 0.98, ok);
    const ride = wormMini(g, mat, 0.95);
    ride.position.set(0.14, 0.62, 0.03);
    return { g, face, ok, sick, ride, base: y + 0.6 };
  });
  /* con sâu lớn: một lưới instanced cho thân, một lưới cho đầu */
  const N = 14;
  const seg = new THREE.SphereGeometry(0.12, 12, 9);
  seg.setAttribute("color", new THREE.Float32BufferAttribute(new Array(seg.attributes.position.count * 3).fill(1), 3));
  seg.setAttribute("glow", new THREE.Float32BufferAttribute(new Array(seg.attributes.position.count).fill(0.35), 1));
  const body = new THREE.InstancedMesh(seg, mat, N), col = new THREE.Color(), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) body.setColorAt(i, col.set(i % 2 ? "#b47cff" : "#8d52e6"));
  body.frustumCulled = false;
  group.add(body);
  const head = node(group);
  part(head, mat, (b) => {
    b.ball(0, 0, 0, 0.19, "#a466f5", { glow: 0.3 });
    eyes(b, 0, 0.07, 0.14, 0.066, 0.075);
    b.torus(0, -0.05, 0.18, 0.055, 0.016, "#16103a", { arc: Math.PI, rz: Math.PI, seg: 10, glow: 0.3 });
    for (const k of [-1, 1]) {
      b.cyl(k * 0.09, 0.23, 0, 0.015, 0.015, 0.18, "#c99bff", { rz: -k * 0.45, seg: 6, glow: 0.5 });
      b.ball(k * 0.13, 0.32, 0, 0.035, "#e2c4ff", { glow: 0.8, seg: 8, seg2: 6 });
    }
  });
  const box = node(group, 0.5, 0.55, 1.45);
  part(box, mat, (b) => {
    b.box(0, -0.12, 0, 0.82, 0.42, 0.5, "#e7b45c", { r: 0.07, glow: 0.2 });
    b.box(0, -0.12, 0.26, 0.09, 0.44, 0.02, "#6b5022", { glow: 0.2 });
    for (let k = 0; k < 6; k++) b.box(k % 2 ? 0.035 : -0.035, 0.05 - k * 0.07, 0.28, 0.07, 0.035, 0.02, "#f4f6ff", { glow: 0.6 });
    b.box(0, 0.24, -0.26, 0.82, 0.07, 0.4, "#f0c677", { rx: -0.7, glow: 0.2 });
  });
  const sleeper = wormMini(box, mat, 1.15);
  sleeper.position.set(0.14, 0.14, 0.05);
  const zz = label("z z z", { color: "#d9c8ff", size: 0.34, halo: "rgba(120,80,220,.9)" });
  group.add(zz);
  const rings = [0, 1, 2].map(() => part(group, mat, (b) => b.torus(0, 0, 0, 0.2, 0.026, "#7ff0c0", { arc: Math.PI * 0.7, rz: -Math.PI * 0.35, glow: 0.9 })));

  const pts = Array.from({ length: 7 }, () => new THREE.Vector3()), path = new THREE.CatmullRomCurve3(pts), v = new THREE.Vector3();
  function route() {
    student.hand(pts[0]);
    MATES.forEach(([, , x, y, z], i) => {
      pts[2 + i * 2].set(x - 0.05, y + 1.25, z + 0.12);
      pts[1 + i * 2].lerpVectors(pts[2 * i], pts[2 + i * 2], 0.5).y += 0.45;
    });
    path.updateArcLengths();
  }
  function lay(u, time) {
    for (let i = 0; i < N; i++) {
      const k = clamp(u - (i + 1) * 0.024);
      path.getPoint(k, v);
      v.y += Math.sin(time * 9 - i * 0.9) * 0.05;
      const s = u > 0.01 ? 1.05 - (i / N) * 0.55 : 0.001;
      body.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
    }
    body.instanceMatrix.needsUpdate = true;
    path.getPoint(clamp(u), v);
    head.position.set(v.x, v.y + Math.sin(time * 9) * 0.05 + 0.03, v.z);
    head.rotation.y = 0.42 + Math.sin(time * 3) * 0.2;
    head.visible = u > 0.01;
  }
  return {
    box: [-1.1, 0.45, -0.3, 1.95, 2.95, 1.0],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      route();
      const bad = state === "bad", call = state === "good" && art === "call", keep = state === "good" && art === "keep";
      /* mốc đến từng máy: 2/6, 4/6, 6/6 đường đi */
      const u = bad ? span(t, 0.2, 1.0) / 3 + span(t, 1.1, 1.9) / 3 + span(t, 2.0, 2.8) / 3 : 0;
      body.visible = bad;
      lay(u, time);
      if (!bad) head.visible = false;
      phones.forEach((p, i) => {
        const hit = bad && u >= (i + 1) / 3 - 0.004, carrier = call && i === 0;
        p.face.material.map = hit || carrier ? p.sick : p.ok;
        p.ride.visible = hit || carrier;
        if (hit) p.ride.scale.setScalar(0.95 * back(span(t, 1.0 + i * 0.9, 1.4 + i * 0.9)));
        else p.ride.scale.setScalar(0.95);
        p.g.rotation.z = hit ? Math.sin(time * 11 + i) * 0.08 : carrier ? Math.sin(time * 30) * 0.03 * (Math.sin(time * 4) > 0 ? 1 : 0) : 0;
        p.g.position.y = p.base + (state === "good" && !carrier ? Math.abs(Math.sin(time * 3 + i)) * 0.08 : 0);
      });
      box.visible = zz.visible = keep;
      if (keep) {
        box.scale.setScalar(back(span(t, 0, 0.5)));
        sleeper.rotation.z = Math.sin(time * 2) * 0.08;
        zz.position.set(1.0, 1.1 + Math.sin(time * 1.6) * 0.1, 1.45);
      }
      student.hand(v);
      rings.forEach((r, i) => {
        r.visible = call;
        const k = (time * 0.8 + i / 3) % 1;
        r.position.set(mix(v.x + 0.15, 0.2, k), mix(v.y + 0.35, 1.5, k), mix(v.z, 1.15, k));
        r.scale.setScalar(0.6 + k * 0.9);
        r.rotation.set(0, 0.3, 0);
      });
      if (state === "idle") return { pose: "phone", mood: "calm", yaw: 0.25, pitch: 0.18 };
      if (bad) return t < 1 ? { pose: "phone", mood: "wow", yaw: 0.2, pitch: 0.2 } : { pose: "head", mood: "shock", yaw: 0.5, pitch: -0.08 };
      if (call) return { pose: "phone", mood: t > 1.2 ? "happy" : "wow", yaw: 0.5, pitch: 0 };
      return { pose: "firm", mood: "happy", yaw: 0.35, pitch: 0.05 };
    },
  };
}
