/* Bản đồ mạng: các món đặt trên mặt phẳng, đường nối, xe tin chạy thật theo đường và tự tìm đường khác khi đứt.
   createMap(mat, parent, { nodes: [{ id, kind, label, color, scale }], links: [[a, b]] }) */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, fit, round, squash } from "./kit-nha-may.js";
import { model } from "./net-models.js";
import { road, car as makeCar } from "./net-road.js";

const BADGE = { ok: ["✓", "#14703a"], no: ["✕", "#b3261e"], wow: ["!", "#a85a00"], ask: ["?", "#24558f"], love: ["♥", "#d6336c"], from: ["Từ", "#24558f"] };
const key = (a, b) => (a < b ? a + "|" + b : b + "|" + a);

function tag(text) {
  const lines = text.split("|"), h = lines.length > 1 ? 0.62 : 0.4;
  const t = panel(1.28, h, (c, W, H) => {
    round(c, 0, 0, W, H, Math.min(H / 2, 46), "#1d2a55");
    lines.forEach((l, i) => fit(c, l, W / 2, lines.length > 1 ? H * (0.29 + i * 0.43) : H / 2 + 2, W * 0.92, lines.length > 1 ? H * 0.4 : H * 0.72, i ? "#ffe59a" : "#fff"));
  });
  t.userData.h = h;
  return t;
}

export function createMap(mat, parent, { nodes, links }) {
  const layer = new THREE.Group();
  parent.add(layer);
  const N = new Map(), R = new Map(), cars = [];
  for (const n of nodes) {
    const g = new THREE.Group(), body = model(mat, n.kind, n.color), badge = panel(0.54, 0.54, null);
    body.scale.setScalar(n.scale || 1);
    body.position.z = 0.3;
    let label = tag(n.label);
    label.position.set(0, -0.52 - label.userData.h / 2, 0.5);
    badge.position.set(0.5, 0.48, 0.9);
    badge.visible = false;
    g.add(body, label, badge);
    layer.add(g);
    N.set(n.id, { ...n, g, body, tagMesh: label, badge, pos: [0, 0], on: true, mark: "" });
  }
  for (const [a, b] of links) R.set(key(a, b), { a, b, road: road(layer), want: "on" });

  const linkOk = (a, b) => { const l = R.get(key(a, b)); return !!l && l.want === "on" && N.get(a).on && N.get(b).on; };
  /* đường ngắn nhất theo số chặng; bằng nhau thì ưu tiên đường khai báo trước */
  function path(from, to) {
    const prev = new Map([[from, null]]), queue = [from];
    while (queue.length) {
      const at = queue.shift();
      if (at === to) break;
      for (const l of R.values()) {
        const nx = l.a === at ? l.b : l.b === at ? l.a : null;
        if (nx && !prev.has(nx) && linkOk(at, nx)) { prev.set(nx, at); queue.push(nx); }
      }
    }
    if (!prev.has(to)) return null;
    const out = [to];
    while (prev.get(out[0])) out.unshift(prev.get(out[0]));
    return out;
  }
  function paintRoads() {
    const signed = new Set();
    for (const l of R.values()) {
      /* một nút tắt làm đứt nhiều đường: chỉ cắm một biển ✕ cho đỡ rối */
      const off = [l.a, l.b].filter((id) => !N.get(id).on), broken = l.want === "on" && off.length > 0;
      l.road.look(broken ? (off.some((id) => signed.has(id) || N.get(id).quiet) ? "dead" : "cut") : l.want);
      if (broken) off.forEach((id) => signed.add(id));
      l.road.set(N.get(l.a).pos, N.get(l.b).pos);
    }
  }
  function drop(c) {
    layer.remove(c.m.group);
    cars.splice(cars.indexOf(c), 1);
  }
  const api = {
    layer, N, path,
    place(pos) {
      for (const [id, n] of N) if (pos[id]) { n.pos = pos[id]; n.g.position.set(pos[id][0], pos[id][1], 0); }
      paintRoads();
    },
    /* trạng thái đường: "on" | "plan" | "cut" */
    link(a, b, want) { const l = R.get(key(a, b)); l.want = want; paintRoads(); },
    linkState: (a, b) => R.get(key(a, b)).want,
    /* quiet: nút đã tự ghi TẮT thì không cắm biển ✕ ĐỨT lên đường */
    power(id, on, { quiet = false } = {}) { const n = N.get(id); n.on = on; n.quiet = quiet; paintRoads(); squash(n.g, 0.12); },
    isOn: (id) => N.get(id).on,
    show(id, on) {
      N.get(id).g.visible = on;
      for (const l of R.values()) if (l.a === id || l.b === id) l.road.show(on && N.get(l.a).g.visible && N.get(l.b).g.visible);
    },
    relabel(id, text) {
      const n = N.get(id);
      if (n.label === text) return;
      n.label = text;
      n.g.remove(n.tagMesh);
      n.tagMesh.material.map.dispose(); n.tagMesh.geometry.dispose(); n.tagMesh.material.dispose();
      n.tagMesh = tag(text);
      n.tagMesh.position.set(0, -0.52 - n.tagMesh.userData.h / 2, 0.5);
      n.g.add(n.tagMesh);
    },
    badge(id, mark = "") {
      const n = N.get(id);
      if (n.mark === mark) return;
      n.mark = mark;
      n.badge.visible = !!mark;
      if (!mark) return;
      n.badge.redraw((c, W, H) => {
        c.beginPath(); c.arc(W / 2, H / 2, W * 0.45, 0, 7); c.fillStyle = "#fff"; c.fill();
        c.lineWidth = W * 0.09; c.strokeStyle = BADGE[mark][1]; c.stroke();
        fit(c, BADGE[mark][0], W / 2, H / 2 + H * 0.04, W * 0.7, H * 0.62, BADGE[mark][1]);
      });
      squash(n.badge, 0.25);
    },
    bump: (id) => squash(N.get(id).body, 0.18),
    /* gửi một xe; trả Promise { ok, trail }. stay: kẹt thì đứng chờ ở nút, có đường lại chạy tiếp */
    send(from, to, { color, text, speed = 2.6, stay = false, onHop } = {}) {
      if (cars.length >= 10) drop(cars[0]);
      const m = makeCar(mat, color);
      if (text) m.look(text);
      layer.add(m.group);
      return new Promise((done) => {
        cars.push({ m, to, at: from, next: null, k: 0, speed, stay, onHop, trail: [from], done, wait: 0, side: (cars.length % 3 - 1) * 0.07 });
        const p = N.get(from).pos;
        m.group.position.set(p[0], p[1], 0.72);
      });
    },
    clear() { for (const c of [...cars]) { c.done({ ok: false, trail: c.trail, cleared: true }); drop(c); } },
    get cars() { return cars.map((c) => ({ at: c.at, next: c.next, to: c.to, wait: c.wait > 0 })); },
    tick(dt, fast) {
      const v = fast ? 5 : 1;
      for (const c of [...cars]) {
        if (c.next && !c.back && !linkOk(c.at, c.next)) {
          /* đường vừa đứt: quay đầu về nút phía sau */
          [c.at, c.next] = [c.next, c.at];
          c.k = 1 - c.k;
          if (!N.get(c.next).on) { c.next = c.at; }
          c.back = true;
          c.turned = true;
        }
        if (!c.next) {
          if (c.at === c.to) { c.done({ ok: true, trail: c.trail, turned: !!c.turned }); drop(c); continue; }
          const p = path(c.at, c.to);
          if (!p) {
            c.wait += dt;
            c.m.group.position.z = 0.72 + Math.abs(Math.sin(c.wait * 8)) * 0.14;
            if (!c.stay && c.wait > 0.9 / v) { c.done({ ok: false, trail: c.trail }); drop(c); }
            continue;
          }
          c.wait = 0;
          c.next = p[1];
          c.k = 0;
        }
        const a = N.get(c.at).pos, b = N.get(c.next).pos, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.01;
        c.k += (dt * c.speed * v) / L;
        /* đã quay đầu (back) thì chạy về tới nút rồi mới tính đường lại */
        const k = Math.min(1, c.k), ang = Math.atan2(dy, dx);
        c.m.group.position.set(a[0] + dx * k - Math.sin(ang) * c.side, a[1] + dy * k + Math.cos(ang) * c.side, 0.72);
        c.m.head(ang);
        if (c.k >= 1) {
          c.at = c.next;
          c.next = null;
          c.back = false;
          c.trail.push(c.at);
          c.onHop?.(c.at);
        }
      }
    },
  };
  return api;
}
