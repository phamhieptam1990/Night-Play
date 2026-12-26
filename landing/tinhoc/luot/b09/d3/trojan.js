/* Trojan: ngựa gỗ to lăn vào như món quà; bụng mở, phím bị chép rơi ra, bản sao bay lên cuốn sổ. Nhánh khôn: quầy kho chính thức. */
import { part, node, plate, texture, rr, write, span, back, mix } from "./kit.js";
import { eyes, tick } from "./things.js";

export function horse(parent, mat) {
  const g = node(parent);
  const WOOD = "#c98a46", DARK = "#98602c", o = { glow: 0.12 };
  part(g, mat, (b) => {
    b.box(0, 0.14, 0, 1.75, 0.14, 0.78, DARK, o);
    for (const x of [-0.66, 0.66]) for (const z of [-0.42, 0.42]) {
      b.cyl(x, 0.14, z, 0.17, 0.17, 0.1, "#5a3a1c", { rx: Math.PI / 2 });
      b.cyl(x, 0.14, z + Math.sign(z) * 0.06, 0.06, 0.06, 0.03, "#ffd27a", { rx: Math.PI / 2, glow: 0.4 });
    }
    for (const x of [-0.55, 0.52]) for (const z of [-0.2, 0.2]) b.box(x, 0.48, z, 0.17, 0.62, 0.17, DARK, o);
    b.box(0, 1.06, 0, 1.5, 0.72, 0.66, WOOD, { r: 0.18, ...o });
    for (const x of [-0.5, 0.5]) b.box(x, 1.06, 0, 0.08, 0.75, 0.69, DARK, o);
    b.box(0.72, 1.55, 0, 0.4, 0.82, 0.38, WOOD, { rz: -0.5, r: 0.12, ...o });
    b.box(1.07, 1.92, 0, 0.66, 0.38, 0.38, WOOD, { rz: -0.22, r: 0.13, ...o });
    for (const z of [-0.12, 0.12]) b.cone(0.88, 2.2, z, 0.08, 0.24, DARK, { rz: 0.15, ...o });
    for (let i = 0; i < 5; i++) b.ball(0.45 + i * 0.09, 1.55 + i * 0.13, 0, 0.13, "#6b3f8f", { glow: 0.2 });
    for (let i = 0; i < 4; i++) b.ball(-0.82 - i * 0.07, 1.18 - i * 0.17, 0, 0.14 - i * 0.02, "#6b3f8f", { glow: 0.2 });
    b.ball(1.14, 1.98, 0.2, 0.05, "#241204", { glow: 0.3 });
    b.ball(1.37, 1.86, 0.17, 0.03, "#241204");
    b.box(-0.02, 1.02, 0.325, 0.74, 0.46, 0.03, "#2a160a", { r: 0 });
  });
  const peek = part(g, mat, (b) => eyes(b, -0.02, 1.08, 0.34, 0.085, 0.13));
  const door = node(g, -0.02, 0.79, 0.37);
  part(door, mat, (b) => {
    b.box(0, 0.23, 0, 0.76, 0.46, 0.06, "#e0a45c", o);
    b.ball(0, 0.36, 0.05, 0.045, "#ffd65a", { glow: 0.5 });
  });
  return { g, door, peek };
}

const cap = (ch) => texture(96, 96, (g) => { rr(g, 4, 4, 88, 88, 18, "#f3f5ff"); write(g, ch, 48, 52, 56, "#3b2796"); });

export function trojan({ group, mat, student }) {
  const h = horse(group, mat);
  h.g.rotation.y = 0.28;
  const tag = node(h.g, 0.0, 1.78, 0.4);
  plate(tag, 0.95, 0.42, texture(224, 100, (g, w, ht) => { rr(g, 2, 2, w - 4, ht - 4, 24, "#ffdf8c"); write(g, "MIỄN PHÍ!", w / 2, ht / 2 + 2, 40, "#7a1f4a"); }));
  const keys = [..."MK1A2@7"].map((ch) => {
    const k = node(group);
    part(k, mat, (b) => b.box(0, 0, -0.05, 0.3, 0.3, 0.1, "#c7cdf0", { r: 0.05, glow: 0.3 }));
    plate(k, 0.28, 0.28, cap(ch), 0, 0, 0.005);
    const copy = plate(group, 0.24, 0.24, cap(ch));
    copy.material.color.set(0x8fe9ff);
    return { k, copy };
  });
  const noteTex = texture(384, 160, () => {});
  const note = node(group, 1.0, 2.8, 0.35);
  plate(note, 1.5, 0.62, noteTex);
  let shown = -1;
  const jot = (n) => {
    if (n === shown) return;
    shown = n;
    noteTex.userData.redraw((g, w, ht) => {
      rr(g, 3, 3, w - 6, ht - 6, 28, "#fff6d8");
      write(g, "PHÍM BỊ CHÉP", w / 2, 44, 34, "#7a1f4a");
      for (let i = 0; i < 7; i++) { g.beginPath(); g.fillStyle = i < n ? "#3b2796" : "#e4d8b0"; g.arc(54 + i * 46, 108, 16, 0, 7); g.fill(); }
    });
  };
  const stall = node(group, 1.05, 0, 0.6);
  stall.rotation.y = 0.3;
  part(stall, mat, (b) => {
    b.box(0, 0.45, 0, 1.6, 0.86, 0.7, "#4b63c8", { r: 0.08, glow: 0.15 });
    b.box(0, 0.92, 0.02, 1.72, 0.1, 0.82, "#f4f6ff", { glow: 0.2 });
    for (const x of [-0.76, 0.76]) b.cyl(x, 1.55, -0.3, 0.035, 0.035, 1.3, "#f4f6ff", { glow: 0.3 });
    for (let i = 0; i < 6; i++) {
      const x = -0.75 + i * 0.3, c = i % 2 ? "#ffffff" : "#2fcf9f";
      b.box(x, 2.22, 0.02, 0.3, 0.09, 0.8, c, { rx: 0.35, glow: 0.3 });
      b.cyl(x, 2.04, 0.4, 0.15, 0.15, 0.04, c, { rx: Math.PI / 2, glow: 0.3 });
    }
  });
  plate(stall, 1.45, 0.34, texture(420, 100, (g, w, ht) => { rr(g, 2, 2, w - 4, ht - 4, 24, "#10755a"); write(g, "KHO CHÍNH THỨC", w / 2, ht / 2 + 2, 40, "#fff"); }), 0, 0.5, 0.37);
  const game = node(stall, 0, 1.36, 0.1);
  part(game, mat, (b) => b.box(0, 0, -0.08, 0.66, 0.76, 0.14, "#ff8a5c", { r: 0.05, glow: 0.3 }));
  plate(game, 0.6, 0.7, texture(192, 224, (g, w, ht) => {
    rr(g, 0, 0, w, ht, 14, "#ff8a5c");
    rr(g, 28, 62, 136, 54, 24, "#fff"); rr(g, 58, 36, 76, 42, 18, "#fff");
    for (const x of [58, 134]) { g.beginPath(); g.fillStyle = "#1d1747"; g.arc(x, 118, 20, 0, 7); g.fill(); }
    write(g, "ĐUA XE", w / 2, 174, 40, "#3a1200");
  }), 0, 0, 0.005);
  const seal = node(stall, 0.48, 1.7, 0.3);
  part(seal, mat, (b) => b.cyl(0, 0, -0.06, 0.24, 0.24, 0.07, "#22b884", { rx: Math.PI / 2, seg: 24, glow: 0.4 }));
  tick(seal, mat).scale.setScalar(0.5);

  const from = { x: 0, y: 0, z: 0 };
  return {
    box: [-1.1, 0.1, -0.2, 2.0, 3.1, 1.2],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      const bad = state === "bad", good = state === "good";
      stall.visible = good;
      note.visible = bad;
      tag.visible = state === "idle";
      tag.rotation.z = Math.sin(time * 3) * 0.08;
      const roll = bad ? span(t, 0, 0.7) : 1;
      if (good) {
        h.g.position.set(mix(0.8, 2.35, span(t, 0.1, 1.3)), 0, mix(0.4, -0.7, span(t, 0.1, 1.3)));
        h.g.scale.setScalar(mix(0.9, 0.5, span(t, 0.1, 1.3)));
      } else {
        h.g.position.set(mix(1.9, 0.82, roll), bad ? Math.abs(Math.sin(roll * 9)) * 0.06 : 0, 0.4);
        h.g.scale.setScalar(bad ? 1 : 0.92);
      }
      h.g.rotation.z = state === "idle" ? Math.sin(time * 1.4) * 0.025 : 0;
      const open = bad ? span(t, 0.8, 1.2) : 0;
      h.door.rotation.x = open * 2.2;
      h.peek.visible = bad && t > 0.9;
      h.peek.position.x = Math.sin(time * 2.4) * 0.07;
      from.x = h.g.position.x; from.y = 1.0; from.z = h.g.position.z + 0.45;
      let copied = 0;
      keys.forEach(({ k, copy }, i) => {
        const a = 1.15 + i * 0.22, out = span(t, a, a + 0.45), up = span(t, a + 0.6, a + 1.1);
        k.visible = bad && t > a;
        const tx = -0.05 + (i % 4) * 0.42 + (i > 3 ? 0.2 : 0), tz = 1.25 + (i > 3 ? 0.32 : 0), ty = i > 3 ? 0.2 : 0.3;
        k.position.set(mix(from.x, tx, out), mix(from.y, ty, out) + Math.sin(out * Math.PI) * 0.8, mix(from.z, tz, out));
        k.rotation.set(-0.35 * out, (1 - out) * 4, (i % 3 - 1) * 0.18);
        copy.visible = bad && up > 0 && up < 1;
        copy.position.set(mix(tx, -0.4 + i * 0.19, up), mix(ty, 2.65, up), mix(tz, 0.4, up));
        if (up >= 1) copied++;
      });
      if (bad) jot(copied);
      note.scale.setScalar(back(span(t, 1.1, 1.5)));
      stall.scale.setScalar(0.88 * back(span(t, 0.2, 0.8)) || 0.001);
      seal.scale.setScalar(back(span(t, 1.0, 1.5)) || 0.001);
      game.position.y = 1.36 + (good ? Math.sin(time * 2.2) * 0.05 : 0);
      if (state === "idle") return { pose: "phone", mood: "wow", yaw: 0.45, pitch: 0.05 };
      if (bad) return t < 1.1 ? { pose: "cheer", mood: "happy", yaw: 0.45, pitch: 0 } : { pose: "shock", mood: "shock", yaw: 0.6, pitch: 0.1 };
      return { pose: t > 1.1 ? "cheer" : "phone", mood: "happy", yaw: 0.5, pitch: 0 };
    },
  };
}
