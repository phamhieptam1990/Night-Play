/* Nhân vật đứng cạnh máy giả (b11, b08, b10, b02, b07): người đồ chơi, bảng tên, bong bóng cảm xúc.
   cast(mat, ["em", "vy"]) -> { list: [trái, phải], mood(who, m, mark), tick(t, dt, still) }. m: happy|sad|wow|think.
   mark: "love" | "no" | "wow" | "ask" | "" — kí hiệu to trên đầu, đọc được cả khi không phân biệt màu. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { person } from "./career-people.js";
import { panel, fit, round } from "./kit-nha-may.js";

export const LOOK = {
  em: { name: "Em", shirt: "#ff9f43", style: "spike", hair: "#4a2a1a" },
  vy: { name: "Vy", shirt: "#e85d9a", style: "tail", hair: "#5a2d6e" },
  minh: { name: "Minh", shirt: "#3f9be0", style: "short", hair: "#2b2b45" },
  ban: { name: "Bạn", shirt: "#5cb85c", style: "bun", hair: "#7a4420" },
  shop: { name: "Cửa hàng", shirt: "#7a68d8", style: "short", hair: "#3a2a55", extra: ["apron", "glasses"] },
};
const MARK = { love: ["♥", "#d6336c"], no: ["✕", "#b3261e"], wow: ["!", "#a85a00"], ask: ["?", "#24558f"] };

function one(mat, id) {
  const look = LOOK[id], p = person(mat, look), group = new THREE.Group();
  group.add(p.group);
  const tag = panel(1.2, 0.42, (c, W, H) => { round(c, 0, 0, W, H, H / 2, "#1d2a55"); fit(c, look.name, W / 2, H / 2 + 2, W * 0.86, H * 0.74, "#fff"); });
  tag.position.set(0, 0.36, 0.62);
  const bub = panel(0.8, 0.8, null);
  bub.visible = false;
  group.add(tag, bub);
  let mark = "";
  return {
    id, group, bub,
    mood(m, k = "") {
      p.mood(m);
      if (k === mark) return;
      mark = k;
      bub.visible = !!k;
      if (!k) return;
      bub.redraw((c, W, H) => {
        c.beginPath(); c.arc(W / 2, H / 2, W * 0.47, 0, 7); c.fillStyle = "#fff"; c.fill();
        c.lineWidth = W * 0.07; c.strokeStyle = MARK[k][1]; c.stroke();
        fit(c, MARK[k][0], W / 2, H / 2 + H * 0.04, W * 0.7, H * 0.66, MARK[k][1]);
      });
    },
    tick(t, dt, still) { p.tick(t, dt, still); },
  };
}

export function cast(mat, ids) {
  const list = ids.map((id) => one(mat, id));
  /* bong bóng quay vào giữa để không tràn mép */
  list.forEach((p, i) => p.bub.position.set(i ? -0.72 : 0.72, 1.95, 0.55));
  return {
    list,
    mood(who, m, mark) { list.find((p) => p.id === who)?.mood(m, mark); },
    tick(t, dt, still) { list.forEach((p) => p.tick(t, dt, still)); },
  };
}
