/* Bảng nối dây của cảnh 8: kéo từ chấm ra tới chấm vào (hoặc chạm lần lượt, hoặc bàn phím). Kéo đầu dây ra để tháo. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Wire } from "../core/wire.js";
import { chip } from "./gates.js";
import { GATES } from "./logic.js";
import { INS, OUTS, NODE, canLink, link, value } from "./net.js";
import { sfx } from "../core/sound.js";
import { announce } from "../core/ui.js";

const Z = -2.3;
const OUT_AT = { A: [-1.85, 2.75], B: [-1.85, 1.85], C: [-1.85, 0.95], G1: [0.05, 2.6], N: [0.05, 0.9], G2: [1.9, 1.75] };
const IN_AT = { g1a: [-1.05, 2.98], g1b: [-1.05, 2.22], n: [-1.05, 0.9], g2a: [0.8, 2.13], g2b: [0.8, 1.37], L: [2.6, 1.75] };
const OUT_NAME = { A: "công tắc A", B: "công tắc B", C: "công tắc C", G1: "cổng 1", G2: "cổng 2", N: "cổng NOT" };
const IN_NAME = { g1a: "cổng 1, chân trên", g1b: "cổng 1, chân dưới", g2a: "cổng 2, chân trên", g2b: "cổng 2, chân dưới",
  n: "cổng NOT", L: "đèn" };
const GATE_AT = { G1: [-0.5, 2.6, 0.82, 1.05], N: [-0.5, 0.9, 0.82, 0.6], G2: [1.35, 1.75, 0.82, 1.05] };
export const SOURCE_AT = { A: [-2.6, 2.75], B: [-2.6, 1.85], C: [-2.6, 0.95] };
const P = ([x, y], dz = 0) => [x, y, Z + dz];

export function wiring(ctx, { net, values, change, refuse, key }) {
  const g = ctx.group, wires = new Map();
  let held = null, dragging = false;

  const chips = {};
  for (const n in GATE_AT) {
    const [x, y, w, h] = GATE_AT[n];
    chips[n] = chip(ctx, [x, y, Z - 0.04], w, h);
  }
  const names = [...OUTS, ...INS];
  const at = (n) => OUT_AT[n] || IN_AT[n];
  const ports = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshBasicMaterial(), names.length);
  ports.frustumCulled = false;
  g.add(ports);
  ctx.actors.push(ports); /* chấm nối không chịu làm mờ: ẩn khi không đứng ở cảnh này */
  const m = new THREE.Matrix4(), c = new THREE.Color();

  /* sợi dây đang kéo */
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ff3ff }));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), rope.material);
  rope.visible = tip.visible = false;
  g.add(rope, tip);
  const UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  function pull(to) {
    a.set(...P(OUT_AT[held], 0.1)); b.set(to[0], to[1], Z + 0.1);
    const d = b.clone().sub(a), L = Math.max(0.01, d.length());
    rope.position.copy(a).addScaledVector(d, 0.5);
    rope.quaternion.setFromUnitVectors(UP, d.normalize());
    rope.scale.set(1, L, 1);
    tip.position.copy(b);
    rope.visible = tip.visible = true;
  }

  /* dây đã nối + đầu dây cụt của nguồn đang có điện mà chưa đi đâu */
  function segs(out, pin) {
    const [x0, y0] = OUT_AT[out], [x1, y1] = IN_AT[pin], mx = Math.max(x0 + 0.12, x1 - 0.22);
    const near = [x1 - 0.17, y1];
    return [[P([x0, y0]), P([x0 + 0.12, y0]), P([mx, y1]), P(near)], [P(near), P([x1, y1])]];
  }
  function redraw() {
    const want = new Map();
    for (const pin of INS) {
      const out = net.links[pin];
      if (!out) continue;
      const node = NODE[pin], v = value(net, out, values);
      const whole = node === "L" || value(net, node, values) !== undefined;
      want.set(`${pin}:${out}`, { s: () => segs(out, pin), open: !whole, live: v === 1 });
    }
    const used = new Set(Object.values(net.links));
    for (const out of OUTS) {
      if (used.has(out) || value(net, out, values) !== 1) continue;
      const [x, y] = OUT_AT[out], end = [x + 0.36, y - 0.2];
      want.set(`stub:${out}`, { s: () => [[P([x, y]), P([x + 0.16, y]), P(end)], [P(end), P([end[0] + 0.02, end[1]])]], open: true, live: true });
    }
    for (const [k, w] of wires) if (!want.has(k)) { w.dispose(); wires.delete(k); }
    for (const [k, o] of want) {
      let w = wires.get(k);
      if (!w) wires.set(k, (w = new Wire(g, o.s(), { count: 9, speed: 1.6 })));
      w.flow([!o.open], o.live);
    }
    ["G1", "G2", "N"].forEach((n) => {
      chips[n].set(n === "N" ? "NOT" : n === "G1" ? net.t1 : net.t2);
      chips[n].color(n === "N" ? "#c2487a" : { AND: "#c2591f", OR: "#127e74", XOR: "#8440c4" }[n === "G1" ? net.t1 : net.t2]);
    });
    names.forEach((n, i) => {
      const isOut = i < OUTS.length;
      const on = isOut ? value(net, n, values) === 1 : value(net, net.links[n], values) === 1;
      ports.setColorAt(i, c.set(on ? "#ffd455" : isOut ? "#dfe6ff" : net.links[n] ? "#8f9ad0" : "#4fd8ff"));
    });
    ports.instanceColor.needsUpdate = true;
    for (const n of OUTS) outHot[n].el.setAttribute("aria-pressed", String(held === n));
    for (const pin of INS) {
      const out = net.links[pin];
      inHot[pin].el.setAttribute("aria-label",
        out ? `Đầu vào ${IN_NAME[pin]}: đang nối ${OUT_NAME[out]}. Chạm để tháo` : `Đầu vào ${IN_NAME[pin]}: trống`);
      inHot[pin].el.classList.toggle("aim", !!held && canLink(net, held, pin));
    }
  }

  function hold(out) {
    held = out;
    if (!out) rope.visible = tip.visible = false;
    else announce(`Đang cầm dây từ ${OUT_NAME[out]}. Chọn một đầu vào`);
    outHot.A.el.classList.remove("hint");
    redraw();
  }
  function plug(pin) {
    const out = held;
    if (!out) return;
    held = null;
    rope.visible = tip.visible = false;
    if (link(net, out, pin)) {
      sfx.clack(1);
      announce(`Đã nối ${OUT_NAME[out]} vào ${IN_NAME[pin]}`);
      redraw();
      change();
    } else {
      sfx.fizz();
      redraw();
      refuse();
    }
  }
  function unplug(pin) {
    const out = net.links[pin];
    delete net.links[pin];
    sfx.off();
    announce(`Đã tháo dây khỏi ${IN_NAME[pin]}`);
    redraw();
    change();
    return out;
  }
  const move = (e) => {
    const q = ctx.pick(e.clientX, e.clientY, Z);
    if (q && held) pull(q);
  };
  /* thả tay: tìm đầu vào gần nhất (hoặc thân cổng còn chân trống) */
  function drop(e, cancelled) {
    dragging = false;
    if (!held) return;
    let best = null, dist = 46;
    const near = (xy, pick, d0) => {
      const [sx, sy] = ctx.screen(xy[0], xy[1], Z), d = Math.hypot(sx - e.clientX, sy - e.clientY) + d0;
      if (d < dist) { dist = d; best = pick; }
    };
    if (!cancelled) {
      INS.forEach((pin) => near(IN_AT[pin], pin, 0));
      for (const n in GATE_AT) {
        const free = INS.find((p) => NODE[p] === n && !net.links[p]);
        if (free) near(GATE_AT[n], free, 12);
      }
    }
    if (best) plug(best);
    else hold(null);
  }

  const outHot = {}, inHot = {};
  OUTS.forEach((n) => {
    outHot[n] = ctx.hot({
      label: `Đầu ra ${OUT_NAME[n]}. Kéo hoặc bấm để cầm dây`, at: P(OUT_AT[n], 0.1), size: 0.62, key: `${key}-out-${n}`, hint: n === "A",
      tap: () => { sfx.tick(); hold(held === n ? null : n); },
      drag: (e) => { if (!dragging) { dragging = true; hold(n); } move(e); },
      drop,
    });
  });
  INS.forEach((pin) => {
    inHot[pin] = ctx.hot({
      label: `Đầu vào ${IN_NAME[pin]}`, at: P(IN_AT[pin], 0.1), size: 0.62, key: `${key}-in-${pin}`,
      tap: () => { if (held) plug(pin); else if (net.links[pin]) unplug(pin); },
      drag: (e) => {
        if (!dragging) {
          if (!net.links[pin]) return;
          dragging = true;
          hold(unplug(pin));
        }
        move(e);
      },
      drop,
    });
  });
  ["G1", "N", "G2"].forEach((n) => {
    const [x, y] = GATE_AT[n];
    ctx.hot({
      label: n === "N" ? "Cổng NOT" : `Cổng ${n[1]}: chạm để đổi AND, OR, XOR`, at: P([x, y], 0.2), size: 0.66, key: `${key}-gate-${n}`,
      tap: () => {
        const free = INS.find((p) => NODE[p] === n && !net.links[p]);
        if (held && free) return plug(free);
        if (n === "N") return;
        const t = n === "G1" ? "t1" : "t2";
        net[t] = GATES[(GATES.indexOf(net[t]) + 1) % 3];
        sfx.clack(1);
        announce(`Cổng ${n[1]} là ${net[t]}`);
        redraw();
        change();
      },
    });
  });
  addEventListener("keydown", (e) => e.key === "Escape" && held && hold(null));
  ctx.tick((dt) => {
    const d = ctx.reduce ? dt * 0.35 : dt, t = performance.now() / 1000;
    wires.forEach((w) => w.tick(d));
    for (const n in chips) chips[n].tick(dt, 0);
    names.forEach((n, i) => {
      const open = i >= OUTS.length && !net.links[n];
      const k = open && held ? 1.35 : open && !ctx.reduce ? 1 + Math.sin(t * 4 + i) * 0.12 : 1;
      ports.setMatrixAt(i, m.makeScale(k, k, k).setPosition(...P(at(n), 0.08)));
    });
    ports.instanceMatrix.needsUpdate = true;
  });
  return { redraw, get held() { return held; } };
}
