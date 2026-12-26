/* Cảnh 5 (đèn pin: x in A) và cảnh 6 (robot dọn toa âm: xoá khi duyệt). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { trainScene, picks, walk } from "../core/train-scene.js";
import { flat } from "../core/train-world.js";
import { SEEK, DIRTY } from "./levels.js";

export function seekScene(env) {
  const s = trainScene(env, { slots: 4, top: 2.6 }), { train, pointer } = s;
  const board = s.board(3), lamp = s.lamp();
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.35, 24, 1, true),
    flat("#fff27a", { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  s.group.add(beam);
  beam.visible = false;
  train.set(SEEK);
  const bar = picks(env, "Tìm số", [3, 8, 7].map((v) => ["x" + v, `tìm ${v}`, `${v} in A`]), (k) => { env.put({ x: +k.slice(1) }); env.play(); });
  s.tools = bar;
  const aim = (k) => { const p = train.spot(k); beam.position.set(p[0], p[1] + 1.55, p[2] + 0.35); beam.visible = true; };
  s.set = (p) => {
    train.set(SEEK); train.mark(-1); pointer.at(null); beam.visible = false; board.set(""); lamp.set("");
    for (const v of [3, 8, 7]) bar.buttons["x" + v].setAttribute("aria-pressed", String(p.x === v));
  };
  s.run = async (p, res, me) => {
    if (p.x === null) return null;
    env.line(1);
    const found = SEEK.indexOf(p.x);
    for (let k = 0; k <= (found < 0 ? SEEK.length - 1 : found); k++) {
      aim(k);
      train.mark(k);
      env.sfx.meter(k);
      await env.wait(480);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    const yes = found >= 0;
    if (!yes) { beam.visible = false; train.mark(-1); }
    lamp.set(yes ? "green" : "red");
    board.set(`${p.x} in A: ${yes ? "True" : "False"}`, yes ? "#0b6b3a" : "#b4123a");
    if (yes) pointer.at(train.spot(found), `index ${found}`);
    env.sfx[yes ? "yes" : "no"]();
    return { ok: true, cap: yes ? `True! Gặp ${p.x} đầu tiên ở chỉ số ${found}.` : `Hết tàu không thấy ${p.x}: False.` };
  };
  return s;
}

export function cleanScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.2 }), { train, pointer } = s;
  s.robot();
  const lamp = s.lamp();
  train.set(DIRTY);
  const home = () => { const p = train.spot(0); s.robot().put(p[0] - 0.2, p[2] + 0.62); };
  s.set = () => { train.set(DIRTY); train.mark(-1); pointer.at(null); lamp.set(""); home(); };
  s.onLayout(home);
  s.run = async (p, res, me) => {
    const ok = await walk(env, me, res.trace, async (st) => {
      const { i, A } = st.vars;
      if (A && String(A) !== String(train.values)) {
        env.sfx.gate(false);
        await train.to(A);
        return 300;
      }
      if (i === undefined) return 150;
      if (i < train.values.length) {
        s.walkTo(i);
        train.mark(i);
        pointer.at(train.spot(i), `i = ${i}`);
      }
      return st.line === 2 ? 320 : 220;
    });
    if (!ok) return null;
    const left = res.vars.A.filter((v) => v < 0);
    train.mark(left.length ? res.vars.A.indexOf(left[0]) : -1);
    pointer.at(left.length ? train.spot(res.vars.A.indexOf(left[0])) : null, "sót!");
    lamp.set(left.length ? "red" : "green");
    env.sfx[left.length ? "no" : "done"]();
    return left.length
      ? { ok: false, cap: `Sót ${left[0]}! Xoá xong toa sau dồn lên chỗ i, mà robot đã bước qua.` }
      : { ok: true, cap: "Sạch toa âm: chỉ bước khi KHÔNG xoá." };
  };
  return s;
}
