/* Khiên của em: ba miếng giáp bay vào ghép theo số quy tắc đã chọn; đủ ba thì virus và sâu nảy ra. Trang "Mã độc" dùng lại ba con. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, span, back, mix } from "./kit.js";
import { shieldPieces, tick, virusBall, wormMini } from "./things.js";
import { horse } from "./trojan.js";

const faint = new THREE.MeshBasicMaterial({ color: 0x7f86c8, transparent: true, opacity: 0.22, depthWrite: false });

export function shield({ group, mat }) {
  const g = node(group, 0.85, 1.55, 0.55);
  g.rotation.y = 0.4;
  const ghost = shieldPieces(g, mat);
  ghost.forEach((p) => (p.material = faint));
  const pieces = shieldPieces(g, mat);
  const mark = tick(g, mat);
  mark.position.set(0, 0, 0.18);
  mark.scale.setScalar(1.25);
  const halo = plate(g, 3.0, 3.0, texture(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(110,255,205,.75)"); r.addColorStop(1, "rgba(110,255,205,0)");
    c.fillStyle = r; c.fillRect(0, 0, 128, 128);
  }), 0, 0, -0.3);
  halo.material.depthWrite = false;
  halo.material.alphaTest = 0;
  const bad = [virusBall(group, mat, 0.95), wormMini(group, mat, 1.2)];
  const since = [null, null, null];
  const OFF = [[0, 2.2], [-2.0, -0.6], [2.0, -0.6]];
  return {
    box: [-1.1, 0.5, 0.0, 1.8, 2.7, 0.7],
    idle: [-1.1, 0.5, 0.0, 1.8, 2.7, 0.7],
    pose(t, state, art, time, stillNow, n = 0) {
      const full = state === "good", count = full ? 3 : n;
      pieces.forEach((p, i) => {
        if (i >= count) since[i] = null;
        else if (since[i] === null) since[i] = time;
        const k = stillNow ? 1 : since[i] === null ? 0 : span(time - since[i], 0, 0.55);
        p.visible = i < count;
        p.position.set(OFF[i][0] * (1 - k), OFF[i][1] * (1 - k), (1 - k) * 0.8 + 0.02);
        p.rotation.z = (1 - k) * (i ? (i === 1 ? 1.5 : -1.5) : 0.8);
      });
      ghost.forEach((p, i) => (p.visible = i >= count));
      mark.visible = full;
      mark.scale.setScalar(1.25 * back(span(t, 0.35, 0.8)) || 0.001);
      halo.visible = full;
      g.position.y = 1.55 + Math.sin(time * 1.8) * 0.06;
      g.rotation.y = 0.4 + Math.sin(time * 0.9) * 0.12;
      bad.forEach((v, i) => {
        const ph = (time * 0.55 + i * 0.5) % 1, hit = full ? 0.95 : 0.4;
        const d = ph < 0.6 ? mix(1.75, hit, ph / 0.6) : mix(hit, 1.8, span(ph, 0.6, 1));
        v.position.set(0.85 + d * (i ? 0.75 : 0.85), 1.55 + (i ? -0.6 : 0.6) * d, 0.8);
        v.rotation.z = ph > 0.6 ? (ph - 0.6) * 9 * (i ? -1 : 1) : Math.sin(time * 4) * 0.2;
      });
      if (full) return { pose: "cheer", mood: "happy", yaw: 0.4, pitch: -0.05 };
      return { pose: n ? "firm" : "phone", mood: n ? "firm" : "calm", yaw: 0.5, pitch: 0 };
    },
  };
}

export function mal({ group, mat }) {
  const h = horse(group, mat);
  h.g.position.set(1.0, 0, 0.1);
  h.g.rotation.y = 0.3;
  h.g.scale.setScalar(0.8);
  h.peek.visible = false;
  const v = virusBall(group, mat, 1.4), w = wormMini(group, mat, 1.9);
  part(group, mat, (b) => b.cyl(0.4, 0.04, 0.9, 1.5, 1.5, 0.04, "#3a2f6e", { seg: 40 }));
  return {
    box: [-0.9, 0.2, -0.2, 2.0, 2.9, 1.2],
    idle: [-0.9, 0.2, -0.2, 2.0, 2.9, 1.2],
    pose(t, state, art, time) {
      v.position.set(0.1, 2.3 + Math.sin(time * 2) * 0.1, 0.6);
      v.rotation.z = Math.sin(time * 1.5) * 0.3;
      w.position.set(0.55, 0.65 + Math.sin(time * 2.4) * 0.05, 1.3);
      return { pose: "shock", mood: "wow", yaw: 0.55, pitch: 0 };
    },
  };
}
