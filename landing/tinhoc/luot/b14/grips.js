/* Bài 14: tay nắm điểm neo và tay cầm Bézier đặt trên bàn vẽ. Chạm = chọn, chạm hai lần = đổi trơn/góc, kéo = dời. */
import { moveNode, moveHandle } from "../core/draw-bezier.js";

const clamp = (v) => Math.max(3, Math.min(97, v));
let lastTap = { key: "", t: 0 };
/* bàn vẽ dựng lại danh sách tay nắm sau mỗi lần vẽ, nên cờ "đang kéo" phải nằm ngoài */
let dragging = "";

/* h: { nodes(), sel() , pick(i), moved(), twice(i), handles } */
export function anchorGrips(h) {
  const nodes = h.nodes(), out = [];
  nodes.forEach((n, i) => {
    out.push({ key: "n" + i, label: `Điểm neo ${i + 1}, ${n.kind === "corner" ? "góc" : "trơn"}`, x: n.x, y: n.y,
      shape: (n.kind === "corner" ? "diamond" : "sq") + (h.sel?.() === i ? " sel" : ""),
      drag(x, y) { if (Math.hypot(x - n.x, y - n.y) < 0.8) return; dragging = "n" + i; moveNode(n, clamp(x), clamp(y)); h.live(); },
      end() {
        const dragged = dragging === "n" + i, now = performance.now(), again = !dragged && lastTap.key === "n" + i && now - lastTap.t < 420;
        lastTap = { key: dragged ? "" : "n" + i, t: now };
        h.pick?.(i);
        if (again) h.twice?.(i);
        dragging = "";
        if (dragged) h.moved(i);
      } });
  });
  const s = h.handles ? h.sel() : -1, n = nodes[s];
  if (n) for (const w of ["i", "o"]) {
    if ((w === "i" && s === 0) || (w === "o" && s === nodes.length - 1)) continue;
    out.push({ key: `h${s}${w}`, label: `Tay cầm ${w === "i" ? "vào" : "ra"} của điểm ${s + 1}`, x: n[w + "x"], y: n[w + "y"], shape: "circle",
      drag(x, y) { moveHandle(n, w, clamp(x), clamp(y)); h.live(); },
      end() { h.moved(s, "handle"); } });
  }
  return out;
}
