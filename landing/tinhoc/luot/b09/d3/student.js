/* Em học sinh 15–16 tuổi ngồi ghế xoay: khối tròn, áo hoodie, tai nghe quàng cổ; mặt và dáng đổi theo hậu quả. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, mix } from "./kit.js";

const SKIN = "#f2ae84", HAIR = "#2c2150", HOOD = "#1f9c92", JEAN = "#3f4c92", INK = "#1b1438";
const capsule = (b, x, y, z, r, len, color, o = {}) => b.add(new THREE.CapsuleGeometry(r, len, 5, 14), x, y, z, color, o);

/* mỗi nét mặt là một lưới riêng, chỉ hiện một cái */
function face(head, mat, kind) {
  return part(head, mat, (b) => {
    const g = { glow: 0.55 };
    for (const s of [-1, 1]) {
      const x = s * 0.135, z = 0.335;
      if (kind === "happy") b.torus(x, 0.0, z + 0.012, 0.055, 0.019, INK, { arc: Math.PI, seg: 10, ...g });
      else {
        const wide = kind === "shock" || kind === "wow";
        if (wide) b.ball(x, 0.02, z - 0.01, 0.083, "#ffffff", { kz: 0.5, glow: 0.7 });
        b.ball(x, kind === "sad" ? -0.005 : 0.02, z + 0.025, wide ? 0.045 : 0.052, INK, { ky: kind === "firm" ? 0.7 : 1.15, kz: 0.5, ...g });
        b.ball(x + 0.018, 0.045, z + 0.052, 0.014, "#ffffff", { glow: 1 });
      }
      const tilt = { sad: -s * 0.42, shock: -s * 0.2, firm: s * 0.36, wow: 0 }[kind] || 0;
      const up = kind === "shock" || kind === "wow" ? 0.185 : 0.14;
      b.box(x, up, z - 0.008, 0.12, 0.03, 0.03, HAIR, { rz: tilt });
      b.ball(s * 0.2, -0.085, z - 0.045, 0.06, "#ff8f9b", { ky: 0.55, kz: 0.35, glow: 0.35 });
    }
    const z = 0.352;
    if (kind === "happy") b.add(new THREE.SphereGeometry(0.09, 14, 8, 0, Math.PI * 2, Math.PI / 2), 0, -0.11, z - 0.035, "#8a2f4a", { kz: 0.4, ...g });
    else if (kind === "shock") b.ball(0, -0.16, z - 0.025, 0.066, "#6a2240", { ky: 1.3, kz: 0.4, ...g });
    else if (kind === "wow") b.ball(0, -0.15, z - 0.022, 0.042, "#6a2240", { kz: 0.4, ...g });
    else if (kind === "sad") b.torus(0, -0.185, z - 0.012, 0.064, 0.016, INK, { arc: Math.PI, seg: 10, ...g });
    else if (kind === "firm") b.box(0, -0.15, z - 0.008, 0.12, 0.024, 0.02, INK, g);
    else b.torus(0, -0.105, z - 0.012, 0.065, 0.016, INK, { arc: Math.PI, rz: Math.PI, seg: 10, ...g });
  });
}

/* dáng tay: [vai x, vai z (dang ra), khuỷu x, khuỷu z (gập vào)] */
const POSES = {
  phone: [-0.42, -0.16, -1.35, -0.45],
  shock: [-0.55, 0.62, -1.95, 0.15],
  head: [-0.25, 1.75, -0.6, -2.0],
  cheer: [-0.1, 2.55, -0.25, 0.1],
  firm: [-0.45, 0.05, -1.45, -1.05],
  sad: [-0.3, 0.02, -0.55, -0.15],
  relax: [-0.55, 0.3, -0.75, -0.3],
};

export function makeStudent(scene, mat) {
  const root = node(scene, -0.62, 0, -0.2);
  root.rotation.y = 0.45;
  /* ghế + chân */
  part(root, mat, (b) => {
    b.cyl(0, 0.07, -0.05, 0.42, 0.48, 0.09, "#39406e", { seg: 20 });
    b.cyl(0, 0.34, -0.05, 0.07, 0.07, 0.5, "#8f9ad0");
    b.box(0, 0.62, -0.02, 0.86, 0.14, 0.78, "#e0607a", { r: 0.07 });
    b.box(0, 1.2, -0.44, 0.78, 0.82, 0.14, "#e0607a", { r: 0.07 });
    for (const s of [-1, 1]) {
      capsule(b, s * 0.19, 0.76, 0.2, 0.145, 0.42, JEAN, { rx: Math.PI / 2, glow: 0.14 });
      capsule(b, s * 0.2, 0.45, 0.5, 0.115, 0.42, JEAN, { glow: 0.14 });
      b.box(s * 0.2, 0.11, 0.62, 0.25, 0.17, 0.42, "#dfe3f8", { r: 0.08, glow: 0.05 });
      b.box(s * 0.2, 0.05, 0.62, 0.27, 0.07, 0.44, "#ff8a6b", { r: 0.03, glow: 0.2 });
    }
  });
  const body = node(root, 0, 0.72, 0);
  part(body, mat, (b) => {
    b.ball(0, 0.1, 0, 0.3, JEAN, { ky: 0.65, kx: 1.1, glow: 0.14 });
    capsule(b, 0, 0.44, -0.02, 0.305, 0.3, HOOD, { kx: 1.08, kz: 0.85, glow: 0.06 });
    b.torus(0, 0.82, -0.02, 0.19, 0.085, "#177a72", { rx: Math.PI / 2, glow: 0.06 });
    b.ball(0, 0.74, -0.24, 0.2, "#177a72", { ky: 0.8, glow: 0.06 });
    b.box(0, 0.3, 0.245, 0.34, 0.2, 0.05, "#177a72", { r: 0.05, glow: 0.06 });
    for (const s of [-1, 1]) {
      b.box(s * 0.08, 0.6, 0.265, 0.025, 0.24, 0.02, "#f4f6ff", { glow: 0.5 });
      b.ball(s * 0.24, 0.79, 0.09, 0.095, "#ffc83d", { kx: 0.7, glow: 0.5 });
    }
    b.torus(0, 0.84, -0.02, 0.25, 0.03, "#39406e", { rx: Math.PI / 2 + 0.25, glow: 0.2 });
    b.cyl(0, 0.9, 0, 0.1, 0.12, 0.14, SKIN, { glow: 0.22 });
  });
  const head = node(body, 0, 1.27, 0.02);
  part(head, mat, (b) => {
    b.ball(0, 0, 0, 0.37, SKIN, { ky: 1.04, kz: 0.96, glow: 0.14, seg: 22, seg2: 16 });
    b.add(new THREE.SphereGeometry(0.4, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.47), 0, 0.045, -0.02, HAIR, { rx: -0.36, glow: 0.16 });
    b.ball(0, 0.0, -0.1, 0.36, HAIR, { glow: 0.16, kz: 0.85 });
    for (const [x, y, r, rz] of [[-0.2, 0.27, 0.15, 0.5], [0.02, 0.31, 0.16, 0.25], [0.22, 0.26, 0.13, -0.4]])
      b.ball(x, y, 0.22, r, HAIR, { ky: 0.55, kz: 0.7, rz, glow: 0.16 });
    b.cone(0.06, 0.46, -0.02, 0.09, 0.22, HAIR, { rz: -0.7, glow: 0.16 });
    for (const s of [-1, 1]) b.ball(s * 0.36, -0.03, 0, 0.08, SKIN, { kx: 0.6, glow: 0.12 });
    b.ball(0, -0.055, 0.362, 0.035, "#f0ab85", { glow: 0.3 });
  });
  const faces = {};
  for (const k of ["calm", "happy", "shock", "wow", "sad", "firm"]) faces[k] = face(head, mat, k);

  const arms = [-1, 1].map((s) => {
    const sh = node(body, s * 0.36, 0.66, 0);
    part(sh, mat, (b) => capsule(b, 0, -0.17, 0, 0.11, 0.24, HOOD, { glow: 0.06 }));
    const el = node(sh, 0, -0.34, 0);
    part(el, mat, (b) => {
      capsule(b, 0, -0.14, 0, 0.098, 0.2, HOOD, { glow: 0.06 });
      b.ball(0, -0.34, 0, 0.1, SKIN, { glow: 0.28 });
    });
    return { s, sh, el };
  });
  const phone = part(body, mat, (b) => {
    b.box(0, 0, 0, 0.27, 0.46, 0.05, "#1d1747", { r: 0.035 });
    b.box(0, 0, -0.03, 0.22, 0.4, 0.01, "#bfe9ff", { r: 0, glow: 0.95 });
  }, 0, 0.45, 0.58);
  phone.rotation.x = 0.35;

  let pose = "phone", mood = "calm", yaw = 0, pitch = 0, jump = 0, first = true;
  return {
    root, phone, head,
    /* vị trí cái điện thoại trên tay, theo toạ độ phòng */
    hand(v) { return phone.getWorldPosition(v); },
    set(o) {
      if (o.mood && o.mood !== mood) { jump = o.mood === "shock" || o.mood === "happy" ? 1 : jump; mood = o.mood; }
      pose = o.pose || pose;
      yaw = o.yaw ?? 0; pitch = o.pitch ?? 0;
    },
    tick(dt, t, still) {
      const k = still || first ? 1 : 1 - Math.exp(-dt * 9);
      first = false;
      const P = POSES[pose] || POSES.phone;
      for (const { s, sh, el } of arms) {
        sh.rotation.x = mix(sh.rotation.x, P[0], k); sh.rotation.z = mix(sh.rotation.z, s * P[1], k);
        el.rotation.x = mix(el.rotation.x, P[2], k); el.rotation.z = mix(el.rotation.z, s * P[3], k);
      }
      for (const n in faces) faces[n].visible = n === mood;
      phone.visible = pose === "phone";
      head.rotation.y = mix(head.rotation.y, yaw, k);
      head.rotation.x = mix(head.rotation.x, pitch, k);
      head.rotation.z = still ? 0 : Math.sin(t * 0.9) * 0.035;
      jump = Math.max(0, jump - dt * 1.8);
      const br = still ? 0 : Math.sin(t * 2) * 0.012;
      body.position.y = 0.72 + (still ? 0 : Math.abs(Math.sin(jump * Math.PI * 2)) * 0.16 * jump);
      body.scale.set(1 - br, 1 + br, 1 - br);
      body.rotation.x = mix(body.rotation.x, pose === "shock" || pose === "head" ? -0.1 : pose === "sad" ? 0.14 : 0, k);
    },
  };
}
