/* Lịch nhuận: ba đèn chia 400, 4, 100 sáng theo đúng phép tính; cửa 29/02 mở hoặc khoá. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh } from "../core/fn-room.js";
import { tween } from "../core/kit-nha-may.js";
import { board, buddy } from "../core/order-kit.js";
import { hall } from "./hall.js";

export function leapScene(env) {
  const s = hall(env), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    b.box(1.0, 0.95, -0.55, 1.5, 1.95, 0.2, "#ffd23f", { r: 0.1 });
    b.box(1.0, 0.9, -0.46, 1.22, 1.75, 0.05, "#3b2f8f", { r: 0.04 });
  }));
  const hinge = new THREE.Group();
  hinge.position.set(0.39, 0.9, -0.38);
  hinge.add(mesh(mat, (b) => { b.box(0.61, 0, 0, 1.22, 1.75, 0.1, "#ff7a45", { r: 0.06 }); b.ball(1.06, -0.1, 0.09, 0.07, "#fff3c4"); }));
  const door = board(mat, 0.86, 0.6, { frame: "#7a2f00" });
  door.group.position.set(0.61, 0.32, 0.16);
  hinge.add(door.group);
  s.group.add(hinge);
  const year = board(mat, 1.6, 0.9, { frame: "#e0476c" });
  year.group.position.set(-1.05, 1.95, -0.45);
  s.group.add(year.group);
  const lamps = [400, 4, 100].map((d, i) => {
    const t = board(mat, 1.6, 0.4, { frame: "#5a48bd", mono: true });
    t.group.position.set(-1.05, 1.17 - i * 0.46, -0.3);
    s.group.add(t.group);
    return (state) => t.set([[`%${d} == 0 ${state === null ? "?" : state ? "✓" : "✗"}`, state === null ? "#3a2d80" : "#ffffff"]], state === null ? "#ffffff" : state ? "#0c6b3a" : "#a80f35");
  });
  const who = buddy(mat, { body: "#22b8a6", hat: "#e0476c" });
  who.group.position.set(1.55, 0, 0.65);
  who.group.scale.setScalar(0.7);
  s.group.add(who.group);
  s.box = [-2.0, -0.3, -0.7, 2.0, 2.55, 1.0];
  s.view = { yaw: 0.04, pitch: 0.22 };
  const seen = new Set();
  s.set = (p) => {
    year.set([["29 / 02", "#a80f35"], [String(p.y), "#21164f", 1.4]]);
    lamps.forEach((f) => f(null));
    door.set([["29/02"], ["?"]]);
    hinge.rotation.y = 0;
    who.mood("");
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(1);
    const marks = [p.y % 400 === 0, p.y % 4 === 0, p.y % 100 === 0];
    for (let i = 0; i < 3; i++) {
      env.line(i ? 2 : 1);
      lamps[i](marks[i]);
      sfx.tick();
      await env.wait(380);
      if (!env.live(me)) return null;
    }
    const open = !res.output.includes("không");
    env.line(open ? 4 : 6);
    if (open) {
      sfx.win();
      who.mood("ok");
      door.set([["✓ mở"]]);
      await tween(650, (k) => (hinge.rotation.y = -k * 1.15));
    } else {
      sfx.off();
      who.mood("bad");
      door.set([["✗ khoá"]]);
      await tween(500, (k, raw) => (hinge.rotation.y = -Math.abs(Math.sin(raw * Math.PI * 4)) * 0.07 * (1 - raw)), (k) => k);
    }
    if (!env.live(me)) return null;
    seen.add(p.y);
    const left = [1900, 2000, 2100].filter((y) => !seen.has(y));
    const why = marks[0] ? `${p.y} chia hết cho 400: nhuận.` : marks[2] ? `${p.y} chia hết 100 mà không chia hết 400: không nhuận.`
      : marks[1] ? `${p.y} chia hết 4, không chia hết 100: nhuận.` : `${p.y} không chia hết cho 4: không nhuận.`;
    return { ok: !left.length, out: "in ra: " + res.output.trim(), cap: why + (left.length && left.length < 3 ? ` Lật thử ${left.join(", ")}.` : "") };
  };
  return s;
}
