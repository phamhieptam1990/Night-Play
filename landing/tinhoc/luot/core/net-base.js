/* Khung trạm "bản đồ mạng": tấm sa bàn dựng đứng, bản đồ nút + đường, tấm báo phía trên, nút chạm đè lên nút mạng.
   netBase(ctx, { nodes, links, pos: { tall: { id: [u, v] }, wide: {...} }, land }) — u, v trong 0..1 của sa bàn. */
import { built, squash } from "./kit-nha-may.js";
import { board } from "./phone-kit.js";
import { createMap } from "./net-map.js";

/* area = [x0, y0, x1, y1] tâm các nút; tall: điện thoại dài, mid: dọc thấp và iPad, wide: ngang */
const PLAN = {
  tall: { area: [-1.55, 1.15, 1.55, 4.85], size: 1, card: [0, 6.35], box: [-2.25, 0.2, -0.3, 2.25, 6.9, 0.9] },
  mid: { area: [-2.15, 1.05, 2.15, 3.95], size: 0.86, card: [0, 5.3], box: [-2.85, 0.15, -0.3, 2.85, 5.85, 0.9] },
  wide: { area: [-3.9, 1.0, 3.9, 3.05], size: 0.85, card: [0, 4.35], box: [-4.7, 0.1, -0.3, 4.7, 4.9, 0.9] },
};
export const netMode = (tall) => (!tall ? "wide" : innerHeight / innerWidth >= 1.8 ? "tall" : "mid");

export function netBase(ctx, { nodes, links, pos, land = "#a8e28f", rim = "#6fbf6a" }) {
  const card = board(), slabs = {}, hots = [];
  const map = createMap(ctx.mat, ctx.group, { nodes, links });
  ctx.group.add(card);
  let mode = "tall";
  function slab(m) {
    const [x0, y0, x1, y1] = PLAN[m].area, w = x1 - x0 + 1.4, h = y1 - y0 + 1.6, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 0.1;
    const s = built(ctx.mat, (b) => {
      b.box(cx, cy, -0.3, w + 0.2, h + 0.2, 0.2, rim, { r: 0.1 });
      b.box(cx, cy, -0.18, w, h, 0.1, land, { r: 0.04 });
      /* bụi cây, hoa rải ở mép và khoảng giữa cho có chiều sâu */
      for (let i = 0; i < 26; i++) {
        const u = (i * 0.618) % 1, v = (i * 0.377 + 0.11) % 1, px = cx - w / 2 + 0.2 + u * (w - 0.4), py = cy - h / 2 + 0.2 + v * (h - 0.4);
        if (i % 4) b.ball(px, py, -0.12, 0.05 + (i % 3) * 0.012, ["#fff6a8", "#ffffff", "#ffb3c7"][i % 3], { glow: 0.3 });
        else b.ball(px, py, -0.1, 0.13, "#62c077");
      }
    });
    ctx.group.add(s);
    return s;
  }
  const world = (u, v) => {
    const [x0, y0, x1, y1] = PLAN[mode].area;
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v];
  };
  const api = {
    map, card, world,
    get mode() { return mode; },
    note(a, b, col) { card.show(a, b, col); squash(card, 0.12); },
    /* nút chạm trùng lên một món trên bản đồ */
    hot(id, { label, key = "n-" + id, tap, w = 1.05, h = 1.05 }) {
      const x = ctx.hot({ label, key, at: [0, 0, 0.4], w, h, tap });
      hots.push([id, x]);
      return x;
    },
    layout(tall) {
      mode = netMode(tall);
      const P = PLAN[mode], table = pos[mode === "wide" ? "wide" : "tall"];
      for (const m in slabs) slabs[m].visible = false;
      (slabs[mode] ||= slab(mode)).visible = true;
      map.place(Object.fromEntries(Object.entries(table).map(([id, [u, v]]) => [id, world(u, v)])));
      for (const n of map.N.values()) n.g.scale.setScalar(P.size);
      card.position.set(P.card[0], P.card[1], 0.2);
      for (const [id, h] of hots) { const p = map.N.get(id).pos; h.at.splice(0, 3, p[0], p[1] + 0.14, 0.4); }
    },
    box: () => PLAN[mode].box,
    tick(dt) { map.tick(dt, ctx.reduce); },
  };
  return api;
}
