/* Virus: USB to và bốn tờ tệp; virus nhảy bám từng tệp. Ba kiểu quét: kính lúp đi chỗ hay dính, đúng USB, hoặc khắp phòng. */
import { part, node, plate, texture, rr, write, span, back, mix } from "./kit.js";
import { virusBall } from "./things.js";
import { magnifier } from "./phish.js";
import { label } from "../../core/fx.js";

/* [tên, màu, x, y, z] */
const FILES = [["pptx", "#ff8a5c", 0.4, 1.9, 0.2], ["xlsx", "#2fbf71", 1.35, 1.75, 0.0], ["exe", "#8b7bd8", 0.6, 0.85, 0.95], ["jpg", "#4fb6ff", 1.6, 0.75, 0.75]];
const NAMES = ["thuyettrinh", "danhsach", "tro_choi", "anh_lop"];
const sheet = (name, ext, color, sick) => texture(192, 248, (g, w, h) => {
  g.fillStyle = sick ? "#d5f3c4" : "#f4f6ff";
  g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 58, 8); g.lineTo(w - 8, 58); g.lineTo(w - 8, h - 8); g.lineTo(8, h - 8); g.closePath(); g.fill();
  rr(g, w - 58, 8, 50, 50, 8, sick ? "#9bd880" : "#b9c2ee");
  for (let i = 0; i < 3; i++) rr(g, 30, 58 + i * 24, 120 - i * 18, 11, 5, sick ? "#7bb865" : "#9aa5da");
  rr(g, 24, 138, w - 48, 52, 14, color);
  write(g, "." + ext, w / 2, 166, 38, "#14102e");
  write(g, name, w / 2, 214, 27, "#1d1747", 900, w - 24);
});

export function virus({ group, mat }) {
  const usb = node(group, -0.05, 0.55, 1.35);
  usb.rotation.set(0, 0.4, 0.22);
  part(usb, mat, (b) => {
    b.box(0, 0, 0, 0.44, 0.72, 0.2, "#35b8ff", { r: 0.1, glow: 0.3 });
    b.box(0, 0.5, 0, 0.3, 0.28, 0.13, "#dfe5ff", { r: 0.03, glow: 0.3 });
    for (const x of [-0.07, 0.07]) b.box(x, 0.54, 0.07, 0.07, 0.07, 0.02, "#54608f", { r: 0 });
    b.ball(0, -0.18, 0.11, 0.05, "#baff8a", { glow: 1 });
  });
  const files = FILES.map(([ext, color, x, y, z], i) => {
    const g = node(group, x, y, z);
    g.rotation.y = 0.42;
    const ok = sheet(NAMES[i], ext, color, false), sick = sheet(NAMES[i], ext, color, true);
    const face = plate(g, 0.68, 0.88, ok);
    return { g, face, ok, sick, at: [x, y, z] };
  });
  const bugs = [0, 1, 2, 3].map(() => virusBall(group, mat, 0.9));
  const glass = magnifier(group, mat);
  const burst = part(group, mat, (b) => {
    for (let a = 0; a < 10; a++) b.ball(Math.cos(a * 0.628) * 0.45, Math.sin(a * 0.628) * 0.45, 0, 0.06, a % 2 ? "#baff8a" : "#ffffff", { glow: 1, seg: 8, seg2: 6 });
  });
  const slow = label("hơn 1 giờ…", { color: "#fff3c4", size: 0.34 });
  group.add(slow);
  const usbAt = [-0.05, 1.15, 1.35];

  /* đường kính lúp: danh sách điểm, đi đều trong khoảng a..b */
  const along = (pts, k) => {
    const i = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1))), f = k * (pts.length - 1) - i;
    return [0, 1, 2].map((d) => mix(pts[i][d], pts[i + 1][d], f));
  };
  const on = (i) => [FILES[i][2], FILES[i][3], FILES[i][4] + 0.2];
  const PATHS = {
    quick: [[0.6, 2.4, 0.3], [1.0, 1.7, -1.6], [1.7, 1.5, -1.6], [1.1, 1.55, -1.7]],
    custom: [usbAt, on(0), on(1), on(3), on(2)],
    full: [[1.55, 1.5, -1.7], [-1.6, 1.2, -0.3], [-1.8, 0.9, 1.2], usbAt, on(0), on(1), on(3), on(2)],
  };
  return {
    box: [-1.1, 0.25, -0.2, 2.0, 2.95, 1.35],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      const bad = state === "bad", path = PATHS[art];
      const scanT = art === "full" ? 3.0 : art === "custom" ? 1.8 : 2.0;
      const k = path ? span(t, 0.2, 0.2 + scanT) : 0, caught = (art === "custom" || art === "full") && t > 0.2 + scanT;
      files.forEach((f, i) => {
        const hit = bad && t > 0.75 + i * 0.6;
        f.face.material.map = hit || (i === 2 && art === "quick" && k >= 1) ? f.sick : f.ok;
        f.g.position.y = f.at[1] + Math.sin(time * 1.6 + i * 1.7) * 0.05 - (hit ? 0.04 : 0);
        f.g.rotation.z = hit ? Math.sin(time * 7 + i * 2) * 0.1 : 0;
      });
      bugs.forEach((v, i) => {
        v.visible = false;
        v.rotation.z = Math.sin(time * 4 + i) * 0.25;
        v.scale.setScalar(0.9);
        if (bad) {
          const a = 0.2 + i * 0.6, hop = span(t, a, a + 0.55), src = i ? files[i - 1].at : usbAt, dst = files[i].at;
          v.visible = t > a;
          v.position.set(mix(src[0] + 0.15, dst[0] + 0.2, hop), mix(src[1], dst[1] + 0.3, hop) + Math.sin(hop * Math.PI) * 0.6, mix(src[2], dst[2], hop) + 0.2);
        }
      });
      if (path) {
        /* một con virus nấp sau tệp tro_choi.exe; quét đúng chỗ mới lộ */
        const v = bugs[2], at = FILES[2];
        v.visible = !caught || t < 0.55 + scanT;
        v.position.set(at[2] + 0.3, at[3] + 0.36, at[4] + 0.12);
        v.scale.setScalar(caught ? 0.9 * (1 + span(t, scanT + 0.2, scanT + 0.35) * 0.5) : art === "quick" ? 0.8 : 0.55 + 0.35 * span(t, 0.2 + scanT * 0.8, 0.2 + scanT));
      }
      glass.visible = !!path;
      if (path) {
        const p = along(path, k);
        glass.position.set(p[0] + 0.05, p[1] + Math.sin(time * 3) * 0.04, p[2] + 0.3);
        glass.rotation.y = 0.42;
        glass.scale.setScalar(back(span(t, 0, 0.4)) * 0.95 || 0.001);
      }
      const pop = span(t, scanT + 0.35, scanT + 0.9);
      burst.visible = caught && pop > 0 && pop < 1;
      burst.position.set(FILES[2][2] + 0.3, FILES[2][3] + 0.36, FILES[2][4] + 0.2);
      burst.scale.setScalar(0.3 + pop * 1.3);
      slow.visible = art === "full";
      slow.position.set(1.1, 2.6, 0.4);
      if (state === "idle") return { pose: "phone", mood: "calm", yaw: 0.4, pitch: 0.1 };
      if (bad) return t < 0.9 ? { pose: "phone", mood: "calm", yaw: 0.4, pitch: 0.15 } : { pose: "head", mood: "shock", yaw: 0.55, pitch: 0 };
      if (art === "quick") return { pose: "phone", mood: t > 2 ? "wow" : "calm", yaw: 0.1, pitch: -0.05 };
      return { pose: caught ? "cheer" : "firm", mood: caught ? "happy" : "firm", yaw: 0.5, pitch: 0 };
    },
  };
}
