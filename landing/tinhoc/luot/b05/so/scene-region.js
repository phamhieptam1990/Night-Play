/* Cảnh vùng p, q: hai vùng sáng chồng nhau trên tường. Chọn phép để tô, chạm một chỗ để đặt điểm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { OPS } from "../logic.js";
import { room, pets } from "./room.js";

const CW = 512, CH = 650, R = 165, CP = [198, 220], CQ = [314, 430];
const PW = 4.2, PH = (PW * CH) / CW, MID = 3.6;
/* [p, q, chỗ đặt điểm (px trên tấm vẽ), tên đọc] */
const PARTS = [[1, 0, [130, 150], "chỉ trong vùng p"], [1, 1, [256, 325], "phần chung của p và q"],
  [0, 1, [385, 500], "chỉ trong vùng q"], [0, 0, [425, 90], "ngoài cả hai vùng"]];
const world = ([x, y]) => [(x / CW - 0.5) * PW, MID - (y / CH - 0.5) * PH, -2.3];
const value = (op, p, q) => (op === "NOT" ? 1 - p : OPS[op](p, q));

function draw(g, op, k, dot) {
  g.clearRect(0, 0, CW, CH);
  const circle = (path, [x, y]) => { path.moveTo(x + R, y); path.arc(x, y, R, 0, 7); };
  const clip = ([x, y], inside) => {
    const path = new Path2D();
    if (!inside) path.rect(0, 0, CW, CH);
    circle(path, [x, y]);
    g.clip(path, "evenodd");
  };
  g.fillStyle = "#18205a";
  g.beginPath(); g.roundRect(2, 2, CW - 4, CH - 4, 36); g.fill();
  if (op) PARTS.forEach(([p, q]) => {
    if (!value(op, p, q)) return;
    g.save();
    clip(CP, !!p);
    clip(CQ, !!q);
    g.globalAlpha = k;
    g.fillStyle = "#ffc247";
    g.beginPath(); g.roundRect(2, 2, CW - 4, CH - 4, 36); g.fill();
    g.restore();
  });
  g.lineWidth = 8;
  for (const [c, color] of [[CP, "#9ff3ff"], [CQ, "#ff9fc2"]]) {
    g.strokeStyle = color;
    g.beginPath(); g.arc(c[0], c[1], R, 0, 7); g.stroke();
  }
  g.font = "900 72px ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "#10163f";
  for (const [t, x, y, color] of [["p", 92, 235, "#9ff3ff"], ["q", 425, 418, "#ff9fc2"]]) {
    g.strokeText(t, x, y);
    g.fillStyle = color;
    g.fillText(t, x, y);
  }
  if (dot !== null) {
    const [x, y] = PARTS[dot][2];
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
    g.lineWidth = 9; g.strokeStyle = "#e0336a"; g.stroke();
  }
}

export function regionScene(ctx) {
  room(ctx, { wall: "#4f5aa0", floor: "#8d6c74", trim: "#353c7c", seed: 10 });
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.position.set(0, MID, -2.4);
  ctx.group.add(mesh);
  pets(ctx, { bit: [-1.85, 0, -1.0], cat: [1.7, 0, -1.0], k: 0.55 });
  let op = null, at = null, k = 1;
  const paint = () => { draw(g, op, k, at); tex.needsUpdate = true; };
  ctx.tick((dt) => {
    if (k >= 1) return;
    k = Math.min(1, k + dt * (ctx.reduce ? 100 : 2.6));
    paint();
  });
  paint();
  const read = () => {
    const [p, q] = PARTS[at];
    return op ? `Điểm này: p = ${p}, q = ${q}, nên ${op === "NOT" ? "NOT p" : `p ${op} q`} = ${value(op, p, q)}.` : `Điểm này: p = ${p}, q = ${q}.`;
  };
  return {
    box: [-2.15, 0.25, -2.4, 2.15, MID + PH / 2 + 0.05, -2.2],
    view: { yaw: 0, pitch: 0.12 },
    spots: PARTS.map(([, , xy, name], i) => ({ key: "r" + i, v: i, at: world(xy), size: 1.1, hint: i === 1, label: "Đặt điểm " + name })),
    set(id, o = {}) {
      op = id;
      k = id ? 0 : 1;
      paint();
      if (!id) return;
      ctx.sound.paint(["AND", "OR", "XOR", "NOT"].indexOf(id));
      if (at !== null) o.say?.(read());
    },
    tap(i) {
      at = i;
      paint();
      ctx.sound.paint(i);
      return read();
    },
    why() {},
  };
}
