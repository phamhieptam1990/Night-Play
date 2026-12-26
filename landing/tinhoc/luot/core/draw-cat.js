/* Mèo Mây: logo và linh vật của quán trà hư cấu, dựng bằng chính các hình của bàn vẽ (dùng chung b12-b15, b33).
   catLayers(mood, {x, y, s}) -> mảng đối tượng; catDoc(mood) -> tờ 100x100. mood: happy | sad | think | wow */
import { obj, makeDoc } from "./draw-model.js";

const INK = "#1d2a55";
export function catLayers(mood = "happy", { x = 50, y = 50, s = 1, cloud = "#8fd4ff", fur = "#ffb457" } = {}) {
  const P = (type, dx, dy, w, h, o = {}) => obj(type, { x: x + dx * s, y: y + dy * s, w: w * s, h: h * s, ...o, sw: (o.sw || 0) * s });
  const line = (dx, dy, w, h, pts, c = INK, sw = 2.6) => P("poly", dx, dy, w, h, { pts, open: true, fill: "none", stroke: c, sw });
  const out = [
    P("ellipse", 0, 22, 88, 40, { fill: cloud }), P("ellipse", -30, 14, 34, 34, { fill: cloud }), P("ellipse", 30, 14, 34, 34, { fill: cloud }),
    P("poly", -20, -28, 26, 30, { fill: fur, stroke: INK, sw: 2.4, pts: [[-0.4, -0.5], [0.5, 0.2], [-0.35, 0.5]] }),
    P("poly", 20, -28, 26, 30, { fill: fur, stroke: INK, sw: 2.4, pts: [[0.4, -0.5], [0.35, 0.5], [-0.5, 0.2]] }),
    P("ellipse", 0, -4, 60, 52, { fill: fur, stroke: INK, sw: 2.4 }),
    P("ellipse", 0, 8, 30, 20, { fill: "#fff3dc" }),
  ];
  if (mood === "happy") for (const d of [-13, 13]) out.push(line(d, -8, 10, 5, [[-0.5, 0.5], [0, -0.5], [0.5, 0.5]]));
  else for (const d of [-13, 13]) out.push(P("ellipse", d, -8, mood === "wow" ? 9 : 7, mood === "wow" ? 11 : 8, { fill: INK }));
  out.push(P("poly", 0, 2, 7, 5, { fill: "#e0436b", pts: [[-0.5, -0.5], [0.5, -0.5], [0, 0.5]] }));
  if (mood === "sad") out.push(line(0, 13, 14, 6, [[-0.5, 0.5], [0, -0.5], [0.5, 0.5]]));
  else if (mood === "wow") out.push(P("ellipse", 0, 13, 8, 9, { fill: INK }));
  else if (mood === "think") out.push(line(0, 12, 12, 3, [[-0.5, 0.5], [0.5, -0.5]]));
  else out.push(line(0, 11, 18, 8, [[-0.5, -0.5], [-0.25, 0.5], [0, -0.3], [0.25, 0.5], [0.5, -0.5]]));
  for (const d of [-1, 1]) out.push(line(d * 27, 4, 14, 3, [[-0.5, 0], [0.5, 0]], INK, 1.6), line(d * 27, 10, 14, 4, [[-0.5 * d, -0.5], [0.5 * d, 0.5]], INK, 1.6));
  return out;
}
export const catDoc = (mood, bg = "none") => makeDoc(100, 100, catLayers(mood), bg);
