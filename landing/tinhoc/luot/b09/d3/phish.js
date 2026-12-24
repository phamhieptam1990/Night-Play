/* Lừa đảo: lưỡi câu to thả từ trên xuống móc tấm thẻ mật khẩu khỏi điện thoại, giật lên. Nhánh khôn: soi địa chỉ, hoặc vứt thùng rác. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, rr, write, rod, stick, span, back, mix } from "./kit.js";

export function hookMesh(parent, mat) {
  return part(parent, mat, (b) => {
    const c = "#ffb627", g = { glow: 0.55 };
    b.cyl(0, -0.16, 0, 0.055, 0.055, 0.34, c, g);
    b.torus(0, 0.06, 0, 0.09, 0.035, "#e6ecff", g);
    b.torus(-0.2, -0.33, 0, 0.2, 0.055, c, { arc: Math.PI, rz: Math.PI, ...g });
    b.cone(-0.4, -0.24, 0, 0.1, 0.24, c, g);
  });
}
export function magnifier(parent, mat) {
  const m = node(parent);
  part(m, mat, (b) => {
    b.torus(0, 0, 0, 0.42, 0.07, "#8fe9ff", { seg: 30, glow: 0.7 });
    b.cyl(0.47, -0.47, 0, 0.075, 0.075, 0.55, "#ffc83d", { rz: Math.PI / 4, glow: 0.5 });
  });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.4, 30), new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.18, depthWrite: false }));
  m.add(lens);
  return m;
}
function secret() {
  return texture(320, 160, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 34, "#ffd65a");
    write(g, "MẬT KHẨU", w / 2, 46, 34, "#4a2b00");
    for (let i = 0; i < 6; i++) { g.beginPath(); g.fillStyle = "#3a2200"; g.arc(55 + i * 42, 108, 15, 0, 7); g.fill(); }
  });
}
function address() {
  return texture(640, 220, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 30, "#f6f4ff");
    write(g, "Địa chỉ trang lạ", w / 2, 44, 30, "#5b5299");
    g.font = "900 52px ui-monospace, Menlo, monospace";
    const parts = ["shopvui", "-qua", ".example"], ws = parts.map((p) => g.measureText(p).width);
    let x = (w - ws.reduce((a, b) => a + b)) / 2;
    g.textBaseline = "middle"; g.textAlign = "left";
    parts.forEach((p, i) => {
      if (i === 1) rr(g, x - 6, 72, ws[1] + 12, 72, 14, "#ffcf5c");
      g.fillStyle = i === 1 ? "#7a1f1f" : "#1d1747";
      g.fillText(p, x, 109);
      x += ws[i];
    });
    write(g, "shop thật:  shopvui.example", w / 2, 180, 30, "#0b6b4f");
  });
}

export function phish({ group, mat, student }) {
  const hook = hookMesh(group, mat), line = stick(group, mat, 0.022, "#dfe5ff", { glow: 0.8 });
  hook.scale.setScalar(1.35);
  const card = node(group);
  plate(card, 1.5, 0.75, secret());
  const sign = node(group, 0.75, 0.95, 1.05);
  plate(sign, 2.2, 0.76, address());
  const glass = magnifier(group, mat);
  const bin = node(group, 1.25, 0, 0.55);
  part(bin, mat, (b) => {
    b.cyl(0, 0.45, 0, 0.42, 0.33, 0.86, "#7f8bd0", { seg: 18, glow: 0.2 });
    for (let a = 0; a < 8; a++) b.box(Math.sin(a * 0.785) * 0.39, 0.45, Math.cos(a * 0.785) * 0.39, 0.06, 0.62, 0.04, "#b9c4ff", { ry: a * 0.785 });
  });
  const lid = node(bin, -0.42, 0.9, 0);
  part(lid, mat, (b) => { b.cyl(0.42, 0.04, 0, 0.47, 0.47, 0.09, "#b9c4ff", { seg: 18, glow: 0.25 }); b.torus(0.42, 0.14, 0, 0.11, 0.03, "#b9c4ff", { arc: Math.PI }); });
  const mail = node(group);
  plate(mail, 0.82, 0.56, texture(196, 134, (g, w, h) => {
    rr(g, 2, 2, w - 4, h - 4, 14, "#fff6d8");
    g.strokeStyle = "#c98a2e"; g.lineWidth = 8; g.beginPath(); g.moveTo(10, 12); g.lineTo(w / 2, 76); g.lineTo(w - 10, 12); g.stroke();
    write(g, "QUÀ?", w / 2, 104, 30, "#b4235a");
  }));

  const HOOK = new THREE.Vector3(), TOP = new THREE.Vector3(), P = new THREE.Vector3();
  const put = (x, y, z) => {
    HOOK.set(x, y, z);
    hook.position.copy(HOOK);
    rod(line, TOP.set(x + 0.1, 6.5, z), P.set(x, y + 0.08, z));
  };
  return {
    box: [-1.1, 0.45, -0.3, 1.8, 2.95, 0.7],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      const swing = Math.sin(time * 1.9) * 0.07;
      sign.visible = glass.visible = state === "good" && art === "look";
      bin.visible = mail.visible = state === "good" && art === "bin";
      card.visible = false;
      student.hand(P);
      const hx = P.x, hy = P.y, hz = P.z;
      if (state === "idle") {
        put(1.15 + swing * 2, 2.45 + Math.sin(time * 1.3) * 0.1, 0.45);
        return { pose: "phone", mood: "wow", yaw: 0.1, pitch: 0.22 };
      }
      if (state === "bad") {
        const down = span(t, 0, 0.8), up = span(t, 1.3, 2.3);
        const x = mix(mix(1.2, hx + 0.45, down), 1.3, up), z = mix(mix(0.45, hz, down), 0.55, up);
        const y = mix(mix(3.6, hy + 0.55, down), 2.55 + swing * 0.6, up);
        put(x + swing * up, y, z);
        const out = span(t, 0.75, 1.25);
        card.visible = out > 0;
        card.position.set(mix(hx, HOOK.x - 0.18, out), mix(hy, HOOK.y - 0.72, out), mix(hz, HOOK.z + 0.05, out));
        card.scale.setScalar(0.25 + 0.75 * back(out));
        card.rotation.set(0, 0.42, -0.08 + swing * 1.5 * up);
        if (t < 1.25) return { pose: "phone", mood: "happy", yaw: 0.05, pitch: 0.22 };
        return { pose: "shock", mood: "shock", yaw: 0.55, pitch: -0.22 };
      }
      if (art === "look") {
        const k = span(t, 0.2, 1.5);
        sign.scale.setScalar(back(span(t, 0, 0.5)));
        sign.rotation.y = 0.4;
        glass.position.set(mix(-0.2, 0.82, k), mix(1.9, 0.98, k), mix(1.3, 1.3, k));
        glass.rotation.y = 0.4;
        glass.scale.setScalar(back(span(t, 0.1, 0.6)));
        put(2.35 + swing, mix(2.2, 3.15, span(t, 1.6, 2.6)), -0.2);
        return { pose: t > 1.7 ? "firm" : "phone", mood: t > 1.6 ? "happy" : "firm", yaw: 0.5, pitch: -0.05 };
      }
      const fly = span(t, 0.25, 1.35), shut = span(t, 1.45, 1.85);
      mail.position.set(mix(hx, 1.25, fly), mix(hy, 0.75, fly) + Math.sin(fly * Math.PI) * 1.5, mix(hz, 0.6, fly));
      mail.rotation.set(0, 0.4, fly * 5.5);
      mail.scale.setScalar(t > 1.45 ? 0.001 : 1);
      lid.rotation.z = (span(t, 0.1, 0.5) - shut) * 1.9;
      put(2.3, mix(1.9, 3.4, span(t, 1.6, 2.6)), 0.2);
      return { pose: t > 1.6 ? "cheer" : "phone", mood: t > 1.3 ? "happy" : "firm", yaw: 0.45, pitch: 0 };
    },
  };
}
