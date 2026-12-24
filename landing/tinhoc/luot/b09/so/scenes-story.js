/* Các trang diễn bằng đồ vật trong phòng: virus, worm, trojan, so sánh ba loại, lừa đảo, bắt nạt, Wi-Fi, khiên, câu trong đề. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { play, sfx } from "./world.js";

const VIEW = { yaw: 0.42, pitch: 0.55 };
/* khung sát đồ vật; em học sinh đứng mép trái, có thể ló ra ngoài màn hẹp */
const BOX = [-0.35, 0.25, -0.3, 1.9, 2.8, 1.2];

/* trang một bộ đồ vật: chạm "xem lại" để diễn lại */
function solo(kind, sound, { box = BOX, view = VIEW, state = "bad", spot = [0.8, 1.4, 0.8] } = {}) {
  return (camera) => (ctx) => {
    const s = play(ctx, camera, [kind]);
    const go = () => { s.show(kind, state, "", 0); sound(ctx); };
    return {
      box, view,
      spots: [{ key: "replay", v: "replay", at: spot, size: 1.3, label: "Xem lại cảnh này" }],
      set: () => s.show(kind, state, "", 0, true),
      enter: go,
      tap: () => { go(); return null; },
    };
  };
}
export const virusScene = solo("virus", (c) => { sfx.bloop(c); c.later(1300, () => sfx.glitch(c)); }, { box: [-0.3, 0.35, -0.1, 1.9, 2.75, 1.4] });
export const wormScene = solo("worm", (c) => sfx.crawl(c));
export const trojanScene = solo("trojan", (c) => sfx.creak(c), { box: [-0.25, 0.1, -0.1, 2.0, 3.1, 1.3] });

/* trang so sánh: mỗi mục là [bộ, trạng thái, nhánh, tiếng] */
function versus(map, first, { box = BOX, view = VIEW } = {}) {
  return (camera) => (ctx) => {
    const s = play(ctx, camera, [...new Set(Object.values(map).map((m) => m[0]))]);
    return {
      box, view,
      set(id, o = {}) {
        const [kind, state, art, sound] = map[id || first];
        s.show(kind, state, art, 0, o.instant && !id);
        if (!o.instant) sound(ctx);
      },
    };
  };
}
export const kindsScene = versus({
  virus: ["virus", "bad", "", (c) => sfx.bloop(c)], worm: ["worm", "bad", "", (c) => sfx.crawl(c)], trojan: ["trojan", "bad", "", (c) => sfx.creak(c)],
}, "virus");
export const phishScene = versus({
  gift: ["phish", "bad", "", (c) => sfx.hook(c)], fake: ["stranger", "bad", "", (c) => { sfx.ting(c); c.later(900, () => sfx.glitch(c, 2)); }],
  check: ["phish", "good", "look", (c) => sfx.calm(c)],
}, "gift");
export const bullyScene = versus({
  fight: ["bully", "bad", "", (c) => sfx.blips(c)], keep: ["bully", "more", "shot", (c) => sfx.clink(c, 2)], calm: ["bully", "good", "mom", (c) => sfx.calm(c)],
}, "fight", { box: [-0.8, 0.25, -0.2, 1.8, 2.95, 1.2] });
export const wifiScene = versus({
  leak: ["wifi", "bad", "", (c) => sfx.air(c)], safe: ["wifi", "good", "4g", (c) => sfx.calm(c)],
}, "leak", { box: [-0.3, 0.25, -0.3, 2.2, 3.1, 1.2] });

/* phòng chống: khiên ghép dần, năm viên ngọc là năm thói quen */
export const shieldScene = (camera) => (ctx) => {
  const s = play(ctx, camera, ["shield"], { student: false });
  const gems = [0, 1, 2, 3, 4].map((i) => {
    const a = Math.PI * (0.08 + i * 0.21), m = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: 0x4a4f8c }));
    m.position.set(0.85 - Math.cos(a) * 1.35, 2.0 + Math.sin(a) * 1.25, 0.55);
    ctx.group.add(m);
    return m;
  });
  ctx.tick((dt) => gems.forEach((g) => (g.rotation.y += ctx.reduce ? 0 : dt)));
  return {
    box: [-0.45, 0.45, 0.2, 2.2, 3.45, 0.8], view: { yaw: 0.25, pitch: 0.3 },
    set(n, o = {}) {
      s.show("shield", n >= 5 ? "good" : "idle", "", Math.min(3, Math.ceil((n * 3) / 5)), o.instant);
      gems.forEach((g, i) => { g.material.color.set(i < n ? 0xffd36b : 0x4a4f8c); g.scale.setScalar(i < n ? 1.2 : 0.8); });
      if (!o.instant) sfx.clink(ctx, n);
    },
  };
};

/* "Gặp trong đề": cảnh chờ; đoán xong thì diễn cho thấy */
function quiz(kind, next, art, sound, box = BOX) {
  return (camera) => (ctx) => {
    const s = play(ctx, camera, [kind]);
    return {
      box, view: VIEW,
      set() { ctx.stopTimers(); s.show(kind, "idle", "", 0, true); },
      run(done) {
        ctx.stopTimers();
        s.show(kind, next, art, 0);
        sound(ctx);
        ctx.later(2400, done);
      },
    };
  };
}
export const quizVirus = quiz("virus", "bad", "", (c) => sfx.bloop(c, 1), [-0.3, 0.35, -0.1, 1.9, 2.75, 1.4]);
export const quizPhish = quiz("phish", "bad", "", (c) => sfx.hook(c));
