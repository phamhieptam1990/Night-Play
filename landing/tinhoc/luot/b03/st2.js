/* Trạm 2: cần cẩu gắp đồ thả xuống bốn máy. Đúng thì máy làm thật, nhầm thì ra chuyện cười rồi trả lại. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { machine, crate, built, panel, fit, round, icon, fly, squash, tween, wait, ease, puffs } from "../core/kit-nha-may.js";
import { MACHINES, ITEMS, feed } from "./types.js";

function face(it) {
  return (g, W, H) => {
    if (it.kind === "img") icon(g, "photo", W / 2, H * 0.4, H * 0.55, "#c2367c");
    else if (it.kind === "snd") icon(g, "bell", W / 2, H * 0.4, H * 0.55, "#b96a00");
    else fit(g, it.tag, W / 2, H * 0.4, W * 0.9, H * 0.46, "#10323a");
    fit(g, it.note, W / 2, H * 0.79, W * 0.92, H * 0.2, "#3d5960", 800);
  };
}
function mediaDraw(kind) {
  return (g, W, H) => {
    if (kind === "pic") { g.fillStyle = "#7fd4ff"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(W * 0.72, H * 0.32, H * 0.16, 0, 7); g.fill();
      g.fillStyle = "#2f9d68"; g.beginPath(); g.moveTo(W * 0.1, H); g.lineTo(W * 0.38, H * 0.35); g.lineTo(W * 0.56, H * 0.72); g.lineTo(W * 0.7, H * 0.55); g.lineTo(W * 0.95, H); g.fill(); }
    else if (kind === "ring") { [-1, 0, 1].forEach((k) => icon(g, "bell", W / 2 + k * W * 0.3, H / 2, H * (k ? 0.45 : 0.72), "#b96a00")); }
    else for (let i = 0; i < 420; i++) { const v = (i * 97) % 255; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((i * 53) % W, (i * 31) % H, W / 18, H / 12); }
  };
}

export function station2(ctx) {
  const { mat, group, snd, say } = ctx;
  const M = MACHINES.map((d) => ({ ...d, m: machine(mat, { color: d.color, ico: d.icon, w: 1.45, h: 1.15, screen: false }) }));
  M.forEach((d) => {
    group.add(d.m.group);
    d.sign = panel(1.55, 0.34, (g, W, H) => { round(g, 0, 0, W, H, H / 2, "#fff6df"); fit(g, d.name, W / 2, H / 2, W * 0.92, H * 0.74, "#10323a"); });
    d.sign.visible = false;
    group.add(d.sign);
  });
  const shelf = built(mat, (b) => {
    b.box(0, 0, 0, 3.9, 0.16, 1.2, "#e9c58b", { r: 0.06 });
    for (const x of [-1.93, 1.93]) b.box(x, -1.05, -0.3, 0.14, 2.1, 0.14, "#a9885a");
  });
  group.add(shelf);
  const rail = built(mat, (b) => b.box(0, 0, 0, 7.6, 0.14, 0.3, "#8fb3b8", { r: 0.05 }));
  const claw = built(mat, (b) => {
    b.box(0, 0.16, 0, 0.6, 0.2, 0.4, "#ffd65a", { r: 0.08 });
    for (const s of [-1, 1]) b.box(s * 0.36, -0.1, 0, 0.1, 0.45, 0.24, "#e9b42c", { rz: s * 0.35 });
  });
  const cable = built(mat, (b) => b.cyl(0, 0.5, 0, 0.025, 0.025, 1, "#d7e8ea", { seg: 6 }));
  group.add(rail, claw, cable);
  const smoke = puffs(group, "#cfd8dc"), spark = puffs(group, "#ffe27a");
  let tall = true, big = 1, top = 5.6, item = null, idx = 0, busy = false, total = 0, got = new Set(), text = "", sway = 0, vx = 0, lastX = 0, dragging = false;
  const rest = () => [0, top - 1.05, 0.75];

  const hotM = M.map((d, i) => ctx.hot({ label: `Máy ${i + 1} trên 4: thả món đang gắp vào`, key: "m-" + d.id, at: [0, 0, 0.6], w: 1.45, h: 1.3, tap: () => go(i) }));
  /* tạo sau các máy để món đang gắp nằm trên cùng */
  const hotItem = ctx.hot({ label: "Món đồ trên cần cẩu: kéo thả vào một máy", key: "item", at: [0, 4, 0.75], w: 1.3, h: 1.1,
    tap: () => { if (!busy && item) { squash(item); say("Kéo tớ thả vào một máy!"); } }, drag, drop: release });

  function layout(isTall) {
    tall = isTall;
    top = tall ? 5.85 : 3.8;
    big = tall ? 1.12 : 1.15;
    M.forEach((d, i) => {
      const x = tall ? (i % 2 ? 1.04 : -1.04) : (i - 1.5) * 1.78, y = tall && i < 2 ? 2.15 : 0;
      d.m.group.position.set(x, y, -0.3);
      d.m.group.scale.setScalar(big);
      d.sign.position.set(x, y + 0.15, 0.62);
      hotM[i].at.splice(0, 3, x, y + 0.75 * big, 0.3);
      hotM[i].w = 1.45 * big;
      hotM[i].h = 1.3 * big;
    });
    shelf.visible = tall;
    shelf.position.set(0, 2.07, -0.3);
    rail.position.set(0, top, 0.75);
    if (item && !busy) item.position.set(...rest());
  }
  function next() {
    if (item) group.remove(item);
    item = null;
    if (idx >= ITEMS.length) return finish();
    const it = ITEMS[idx];
    item = crate(mat, { w: 1.2, h: 0.95, draw: face(it) });
    item.userData.it = it;
    item.position.set(-4, top - 1.05, 0.75);
    group.add(item);
    snd("belt");
    fly(item, rest(), 520, 0);
    hotItem.el.hidden = false;
    hotItem.el.setAttribute("aria-label", `Trên cần cẩu: ${it.note} ${it.tag}. Kéo thả vào một máy, hoặc chọn máy`);
  }
  function drag(e) {
    if (busy || !item) return;
    if (!dragging) snd("claw");
    dragging = true;
    const [x, y] = ctx.world(e.clientX, e.clientY, 0.75);
    item.position.set(Math.max(-3.4, Math.min(3.4, x)), Math.max(0.5, Math.min(top - 0.7, y)), 0.75);
  }
  function release(e) {
    dragging = false;
    if (busy || !item) return;
    let best = -1, dist = 1.15;
    M.forEach((d, i) => {
      const p = d.m.group.position, dx = item.position.x - p.x, dy = item.position.y - (p.y + 1.2), k = Math.hypot(dx, Math.max(0, Math.abs(dy) - 0.6));
      if (k < dist) { dist = k; best = i; }
    });
    if (best < 0) fly(item, rest(), 380, 0.2);
    else go(best);
  }
  async function go(i) {
    if (busy || !item) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), d = M[i], p = d.m.group.position, it = item.userData.it, r = feed(d.id, it, total);
    snd("claw");
    await fly(item, [p.x, p.y + 2.1 * big, p.z + 0.55], 420, 0.25);
    if (!alive()) return;
    snd("fall");
    await fly(item, [p.x, p.y + 1.5 * big, p.z], 300, 0);
    if (!alive()) return;
    item.visible = false;
    hotItem.el.hidden = true; /* món đã vào máy: nút chạm của nó không được nằm chắn trên máy */
    d.m.shake(!r.keep);
    snd("thud");
    await wait(300);
    if (!alive()) return;
    /* mỗi máy một giọng; nhầm thì sặc, phì hoặc đọc loạn */
    snd(d.id === "dpt" ? r.screen : r.keep ? d.id : d.id === "so" && !r.out ? "cough" : "boing");
    if (d.id === "dpt") d.m.print("", "#10323a", "#fff", mediaDraw(r.screen));
    else {
      const shown = d.id === "vb" && r.keep ? (text = r.screen) : r.screen;
      d.m.print(shown, r.keep ? "#f4fffc" : "#ffe9b8");
    }
    say(r.say);
    if (r.keep) {
      total = r.total;
      got.add(d.id);
      d.sign.visible = true;
      spark(p.x, p.y + 1.8, 0.4);
      idx++;
      await wait(900);
      if (!alive()) return;
      busy = false;
      next();
    } else {
      smoke(p.x, p.y + 1.7, 0.2);
      await wait(1200);
      if (!alive()) return;
      snd("pop");
      item.visible = true;
      hotItem.el.hidden = false;
      item.position.set(p.x, p.y + 1.7, p.z + 0.4);
      tween(600, (k) => (item.rotation.z = (1 - k) * Math.PI * 4));
      await fly(item, rest(), 600, 0.9);
      if (alive()) busy = false;
    }
  }
  async function finish() {
    hotItem.el.hidden = true;
    say("Bốn nhóm: số, văn bản, lôgic, đa phương tiện.");
    ctx.done();
  }
  return {
    title: "Máy nào nuốt được?", intro: "Kéo đồ thả vào máy hợp bụng nó.",
    box: (isTall) => (isTall ? [-1.85, 0, -0.5, 1.85, 5.9, 1] : [-3.95, -0.05, 0.4, 3.95, 3.95, 0.4]),
    hots: [...hotM, hotItem],
    layout,
    enter() {
      busy = false; idx = 0; total = 0; got = new Set(); text = "";
      M.forEach((d) => { d.m.clear(); d.sign.visible = false; });
      hotItem.el.classList.add("hint");
      next();
    },
    tick(dt) {
      if (!item) return;
      const x = item.position.x;
      vx += ((x - lastX) / Math.max(dt, 0.001) - vx) * Math.min(1, dt * 10);
      lastX = x;
      if (dragging && !ctx.reduce) { sway += (Math.max(-0.5, Math.min(0.5, -vx * 0.07)) - sway) * Math.min(1, dt * 8); item.rotation.z = sway; }
      else if (!busy) item.rotation.z *= Math.exp(-dt * 6);
      const held = item.visible && (!busy || item.position.y > top - 1.6);
      const cx = held ? x : claw.position.x * Math.exp(-dt * 3), cy = held ? item.position.y + item.scale.y * 0.55 : top - 0.5;
      claw.position.set(cx, cy, 0.75);
      cable.position.set(cx, cy + 0.2, 0.75);
      cable.scale.y = Math.max(0.05, top - cy - 0.2);
      hotItem.at.splice(0, 3, x, item.position.y, 1.05);
    },
    demo: { run: (id) => go(MACHINES.findIndex((m) => m.id === id)), set: (i) => { idx = i; busy = false; next(); } },
    get state() { return { idx, busy, total, got: [...got] }; },
  };
}
