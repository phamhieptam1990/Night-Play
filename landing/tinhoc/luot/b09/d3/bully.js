/* Nhóm lớp: bong bóng chat ném đá vụn (không trúng được em). Cãi lại thì sinh sôi; chụp lại, có người lớn vào thì rơi rụng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, rr, write, span, back, mix, clamp } from "./kit.js";
import { grown } from "./grown.js";

/* [chữ, màu, x, y, z] */
const SAY = [["kkk", "#8b7bd8", 0.5, 2.55, 0.0], ["nhìn kìa", "#6f8ed8", 1.3, 1.85, 0.35], ["sticker đi", "#b177c9", 0.55, 0.95, 1.2],
  ["kkkkk", "#6f8ed8", -0.45, 2.9, -0.2], ["quạu kìa", "#8b7bd8", 1.5, 2.75, -0.1], ["chụp lẹ", "#b177c9", 1.65, 0.85, 0.7], ["+37 tin", "#6f8ed8", -1.45, 2.55, 0.5]];
const bubble = (text, color) => texture(320, 192, (g, w, h) => {
  rr(g, 6, 6, w - 12, 132, 62, color);
  g.fillStyle = color; g.beginPath(); g.moveTo(58, 128); g.lineTo(34, 184); g.lineTo(124, 132); g.fill();
  write(g, text, w / 2, 74, 60, "#fff", 900, w - 50);
});

export function bully({ group, mat, student }) {
  const says = SAY.map(([text, color, x, y, z]) => {
    const g = node(group, x, y, z);
    const on = bubble(text, color), off = bubble(text, "#6b6f8f");
    const m = plate(g, 1.0, 0.6, on);
    return { g, m, on, off, at: new THREE.Vector3(x, y, z) };
  });
  const N = 10;
  const rock = new THREE.DodecahedronGeometry(0.085);
  rock.setAttribute("color", new THREE.Float32BufferAttribute(new Array(rock.attributes.position.count).fill([0.62, 0.64, 0.82]).flat(), 3));
  rock.setAttribute("glow", new THREE.Float32BufferAttribute(new Array(rock.attributes.position.count).fill(0.35), 1));
  const rocks = new THREE.InstancedMesh(rock, mat, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  rocks.frustumCulled = false;
  group.add(rocks);
  /* vòm sáng mỏng quanh em: đá nảy ra ở đây */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 14), new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.1, depthWrite: false }));
  dome.position.set(-0.6, 1.3, -0.05);
  group.add(dome);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  flash.position.set(0.3, 1.6, 1.6);
  flash.rotation.y = 0.4;
  group.add(flash);
  const shot = node(group, 0.75, 1.15, 1.35);
  plate(shot, 0.95, 1.2, texture(288, 364, (g, w, h) => {
    rr(g, 0, 0, w, h, 18, "#fff");
    rr(g, 18, 18, w - 36, 268, 12, "#e6e1fb");
    [["Ẩn danh", 40], ["Ẩn danh 2", 122], ["…", 204]].forEach(([n, y]) => { rr(g, 34, y, 204, 62, 24, "#8b7bd8"); write(g, n, 136, y + 32, 28, "#fff"); });
    write(g, "BẰNG CHỨNG · 22:47", w / 2, 324, 26, "#1d1747");
  }));
  const mom = grown(group, mat, false), teacher = grown(group, mat, true);
  const block = says.map((s) => {
    const b = part(s.g, mat, (bd) => {
      bd.torus(0, 0, 0, 0.22, 0.055, "#7ff0c0", { seg: 24, glow: 0.8 });
      bd.box(0, 0, 0, 0.42, 0.09, 0.06, "#7ff0c0", { rz: -0.75, glow: 0.8 });
    }, 0, 0.04, 0.05);
    return b;
  });
  const from = new THREE.Vector3(), to = new THREE.Vector3(-0.55, 1.5, 0), v = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  return {
    box: [-1.35, 0.25, -0.2, 2.0, 3.1, 1.2],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time, stillNow) {
      const bad = state === "bad", shoot = art === "shot", adult = art === "mom" || art === "block";
      const who = art === "block" ? teacher : mom;
      mom.g.visible = art === "mom";
      teacher.g.visible = art === "block";
      const come = span(t, 0.15, 1.2), fade = adult ? span(t, 1.0, 1.9) : 0;
      who.g.position.set(mix(2.9, 0.3, come), Math.abs(Math.sin(come * 12)) * 0.05 * (1 - come), mix(0.6, 0.0, come));
      who.g.rotation.y = mix(-0.9, 0.25, come);
      who.arm.rotation.z = -1.05 * span(t, 1.1, 1.5);
      says.forEach((s, i) => {
        const base = i < 3, born = bad && !base ? span(t, 0.2 + (i - 3) * 0.3, 0.55 + (i - 3) * 0.3) : 0;
        const size = base ? 1 : bad ? back(born) : shoot || adult ? (i < 5 ? 1 : 0) : 0;
        s.g.visible = size > 0.01 && fade < 1;
        s.g.scale.setScalar(Math.max(0.001, size * (1 - fade * 0.75)));
        s.g.position.copy(s.at);
        s.g.position.y += Math.sin(time * 2 + i * 1.9) * 0.06 - fade * fade * (s.at.y - 0.25);
        s.g.rotation.set(0, 0.4, bad ? Math.sin(time * 13 + i) * 0.11 : fade * (i % 2 ? 1 : -1) * 1.2);
        s.m.material.map = (shoot && t > 0.5) || adult ? s.off : s.on;
        block[i].visible = art === "block" && t > 0.55 + i * 0.09;
      });
      /* đá vụn: bay từ bong bóng tới vòm sáng rồi nảy rơi */
      const n = bad ? N : state === "idle" ? 3 : 0;
      for (let i = 0; i < N; i++) {
        const src = says[i % (bad ? 7 : 3)];
        const k = (time * (bad ? 0.9 : 0.4) + i * 0.137) % 1;
        from.copy(src.at);
        v.subVectors(from, to).setLength(0.95).add(to);
        if (k < 0.62) v.lerpVectors(from, v, k / 0.62);
        else {
          const f = (k - 0.62) / 0.38;
          v.addScaledVector(from.sub(to).normalize(), f * 0.5);
          v.y += Math.sin(f * Math.PI) * 0.3 - f * f * 1.3;
        }
        E.set(k * 9 + i, k * 7, 0);
        const s = i < n && !stillNow ? 1 - clamp((k - 0.85) / 0.15) : i < n ? 0.9 : 0.001;
        rocks.setMatrixAt(i, M.compose(v, Q.setFromEuler(E), S.setScalar(Math.max(0.001, s))));
      }
      rocks.instanceMatrix.needsUpdate = true;
      dome.visible = bad || state === "idle";
      dome.material.opacity = bad ? 0.13 + Math.sin(time * 6) * 0.04 : 0.06;
      flash.material.opacity = shoot ? Math.max(0, 0.85 - Math.abs(t - 0.45) * 4) : 0;
      flash.visible = flash.material.opacity > 0.01;
      shot.visible = shoot && t > 0.45;
      const out = span(t, 0.5, 1.2);
      shot.position.set(mix(-0.25, 0.85, out), mix(1.3, 1.2, out) + Math.sin(time * 1.6) * 0.04, mix(0.6, 1.35, out));
      shot.rotation.set(0, 0.4, mix(0.6, -0.08, out));
      shot.scale.setScalar(Math.max(0.001, back(out)));
      if (state === "idle") return { pose: "phone", mood: "sad", yaw: 0.15, pitch: 0.16 };
      if (bad) return { pose: "firm", mood: "firm", yaw: 0.5, pitch: -0.08 };
      if (shoot) return { pose: "phone", mood: "firm", yaw: 0.45, pitch: 0.1 };
      return { pose: "relax", mood: t > 1.2 ? "happy" : "wow", yaw: t > 1.2 ? 0.25 : 0.7, pitch: -0.08 };
    },
  };
}
