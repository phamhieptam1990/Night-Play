/* Cảnh 1: hai đèn điều kiện đổi theo trời và độ ẩm. Cảnh 2: hai đèn ghép bằng and / or / not mở cổng cho robot. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { makeBed, makeLamp, makeSky, mesh, tag } from "./world.js";

const next = (list, v) => list[(list.indexOf(v) + 1) % list.length];

export function lampScene(env) {
  const s = base(env, { seed: 5, area: [-1.65, -0.75, 1.65, 1.1] }), { mat, sfx } = env;
  const bed = s.add(makeBed(s.group, mat, 0, -0.1, { dat: 70, scale: 1.35, w: 1.05 }));
  const sky = s.add(makeSky(s.group, mat, { y: 2.5, z: -0.6 }));
  const a = s.add(makeLamp(s.group, mat, -1.2, -0.05, { h: 0.85 }));
  const b = s.add(makeLamp(s.group, mat, 1.2, -0.05, { h: 0.85 }));
  s.home(-0.66, 0.78);
  const seen = { a: new Set(), b: new Set() };
  let t0 = 0;
  const names = (p) => { a.name("mưa?"); b.name(`dat ${p.op} 50?`); };
  const truth = (p, res) => (res.trace.find((x) => x.act?.name === "print")?.act.text || "").split(" ").map((w) => w === "True");
  s.box = [-1.65, -0.75, -0.6, 1.65, 2.95, 0.7];
  s.view = { yaw: 0.06, pitch: 0.28 };
  s.hots.push(
    { key: "sky", label: "Bầu trời, chạm để đổi thời tiết", at: () => sky.at(), size: 1.2, hint: true,
      tap: () => env.change("troi", next(["mưa", "nắng", "âm u"], env.p().troi)) },
    { key: "soil", label: "Luống đất, chạm để đổi độ ẩm", at: [0, 0.3, 0], size: 1.1, tap: () => env.change("dat", next([10, 30, 50, 70, 90], env.p().dat)) },
  );
  s.set = (p, res) => {
    names(p);
    bed.set(p.dat);
    sky.set(p.troi);
    const [x, y] = truth(p, res);
    a.set(x); b.set(y);
    seen.a.add(x); seen.b.add(y);
  };
  s.run = async (p, res, me) => {
    names(p);
    bed.set(p.dat);
    sky.set(p.troi);
    a.set(null); b.set(null);
    sfx[{ "mưa": "rain", "nắng": "sun", "âm u": "cloud" }[p.troi]]();
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name !== "print") return 160;
      const [x, y] = truth(p, res);
      a.set(x); seen.a.add(x); sfx[x ? "yes" : "no"]();
      await env.wait(420);
      if (!env.live(me)) return 0;
      b.set(y); seen.b.add(y); sfx[y ? "yes" : "no"]();
      return 300;
    });
    if (!ok) return null;
    const all = seen.a.size === 2 && seen.b.size === 2;
    const [x, y] = truth(p, res);
    return { ok: all, cap: all ? "Điều kiện chỉ ra True hoặc False."
      : x && y ? "Cả hai đèn True. Đổi trời, đổi đất!" : !x && !y ? "Cả hai False. Đổi tiếp nha." : "Một True, một False. Thử tiếp!" };
  };
  const tick = s.tick;
  /* cái móc: trời mưa mà robot vẫn cắm cúi tưới */
  s.tick = (dt, t) => {
    tick(dt, t);
    if (sky.kind === "mưa" && t > t0 && !env.busy()) {
      t0 = t + 1.5;
      s.robot.go(-0.32, 0.52, { arc: 0.25 });
      s.spray.at(-0.05, 0.95, 0.05, 9);
    }
  };
  return s;
}

export function gateScene(env) {
  const s = base(env, { seed: 9, area: [-1.7, -1.75, 1.7, 1.6] }), { mat, sfx } = env;
  const bed = s.add(makeBed(s.group, mat, 0, -1.15, { dat: 30, scale: 1.2 }));
  const sky = s.add(makeSky(s.group, mat, { y: 2.3, z: -1.9, s: 0.85, fall: 0.8 }));
  const kho = s.add(makeLamp(s.group, mat, -1.25, -0.3, { h: 0.6, r: 0.24 }));
  const nang = s.add(makeLamp(s.group, mat, 1.25, -0.3, { h: 0.6, r: 0.24 }));
  s.group.add(mesh(mat, (b) => {
    for (const x of [-0.72, 0.72]) {
      b.box(x, 0.05, 0.35, 0.17, 0.74, 0.17, "#8a5238", { r: 0.04 });
      b.ball(x, 0.47, 0.35, 0.11, "#e0a96d", { seg: 8, seg2: 6 });
    }
  }));
  const arm = new THREE.Group();
  arm.position.set(-0.72, 0.12, 0.43);
  arm.add(mesh(mat, (b) => {
    for (let i = 0; i < 6; i++) b.box(0.12 + i * 0.24, 0, 0, 0.24, 0.13, 0.08, i % 2 ? "#ffffff" : "#e8452c", { r: 0.02, glow: 0.3 });
  }));
  s.group.add(arm);
  const sign = tag(s.group, 0.34).move(-1.05, -0.05, 1.05);
  let lift = 0, want = 0;
  s.add({ tick(dt) { lift += (want - lift) * Math.min(1, dt * 7); arm.rotation.z = lift; } });
  s.home(0.1, 1.2);
  const tried = new Set();
  let opened = false, closed = false;
  s.box = [-1.7, -0.75, -1.6, 1.7, 2.2, 1.35];
  s.view = { yaw: 0.05, pitch: 0.6 };
  s.hots.push(
    { key: "lkho", label: "Đèn đất khô, chạm để đổi độ ẩm", at: kho.at, size: 0.95, hint: true, tap: () => env.change("dat", env.p().dat === 30 ? 70 : 30) },
    { key: "lnang", label: "Đèn trời nắng, chạm để đổi trời", at: nang.at, size: 0.95, tap: () => env.change("troi", env.p().troi === "mưa" ? "nắng" : "mưa") },
  );
  const look = (p) => {
    const dry = p.dat < 50, sun = p.troi === "nắng", x = p.neg ? !dry : dry;
    return { x, sun, open: p.op === "and" ? x && sun : x || sun };
  };
  const paint = (p) => {
    kho.name(p.neg ? "not kho" : "kho"); nang.name("nang");
    bed.set(p.dat); sky.set(p.troi);
  };
  s.set = (p) => {
    paint(p);
    const v = look(p);
    kho.set(v.x); nang.set(v.sun);
    want = v.open ? 1.35 : 0;
    sign.set(v.open ? "cổng mở" : "cổng đóng");
  };
  s.run = async (p, res, me) => {
    paint(p);
    s.robot.home();
    kho.set(null); nang.set(null); want = 0; sign.set("?");
    const went = res.trace.some((x) => x.act?.name === "tuoi");
    const ok = await walk(env, me, res.trace, async (st) => {
      const v = st.vars;
      if (st.line === 2) {
        const x = p.neg ? !v.kho : v.kho;
        kho.set(x); sfx[x ? "yes" : "no"]();
        await env.wait(380);
        if (!env.live(me)) return 0;
        nang.set(v.nang); sfx[v.nang ? "yes" : "no"]();
        return 340;
      }
      if (st.act?.name === "test") {
        want = went ? 1.35 : 0;
        sign.set(went ? "cổng mở" : "cổng đóng");
        sfx.gate(went);
        if (went) return 450;
        s.robot.go(0.44, 0.54, { arc: 0.2 });
        await env.wait(320);
        if (!env.live(me)) return 0;
        sfx.bump();
        s.robot.go(0.44, 0.94, { arc: 0.3 });
        return 420;
      }
      if (st.act?.name === "tuoi") {
        s.robot.go(0.02, -0.6, { arc: 0.5, dur: 0.6 });
        await env.wait(620);
        if (!env.live(me)) return 0;
        sfx.water(2);
        s.spray.at(0.05, 0.95, -1.1, 26);
        bed.set(Math.min(65, p.dat + 30));
        return 650;
      }
      return 200;
    });
    if (!ok) return null;
    tried.add(p.op);
    if (went) opened = true; else closed = true;
    const done = tried.size === 2 && opened && closed;
    const cap = p.neg ? "not lật đèn: True thành False." : p.op === "and"
      ? (went ? "and: hai đèn xanh mới mở." : "and: thiếu một đèn là đóng.")
      : went ? "or: một đèn xanh là đủ." : "or: tắt cả hai mới đóng.";
    return { ok: done, cap };
  };
  return s;
}
