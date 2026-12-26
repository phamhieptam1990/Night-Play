/* Đơn pháo hoa: bảng trời đêm vẽ đường bay y = ax² + bx + c; pháo nổ đúng chỗ chạm đất (0, 1, 2 điểm hoặc cả đường). */
import { panel, round, fit, tween } from "../core/kit-nha-may.js";
import { mesh } from "../core/fn-room.js";
import { buddy } from "../core/order-kit.js";
import { yard } from "./yard.js";

const W0 = -3.5, W1 = 4.5, H0 = -4.6, H1 = 4.6;

export function fireScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const sky = panel(3.7, 2.6, null, { px: 190 });
  sky.position.set(0, 1.75, -0.55);
  s.group.add(sky);
  s.group.add(mesh(mat, (b) => {
    b.box(0, 1.75, -0.62, 3.9, 2.8, 0.08, "#ff9f43", { r: 0.1 });
    for (const x of [-1.6, 1.6]) b.cyl(x, 0.2, -0.65, 0.06, 0.06, 0.5, "#8f9aa3");
  }));
  const who = buddy(mat, { body: "#e0245e", hat: "#ffd23f" });
  who.group.position.set(-1.75, 0, 0.8);
  who.group.scale.setScalar(0.62);
  s.group.add(who.group);
  s.box = [-2.05, -0.3, -0.7, 2.05, 3.2, 1.1];
  s.view = { yaw: 0, pitch: 0.2 };
  const seen = new Set();
  let cur = { a: 1, b: -2, c: -3 };
  const f = (x) => cur.a * x * x + cur.b * x + cur.c;
  function roots() {
    const { a, b, c } = cur;
    if (a === 0) return b !== 0 ? [-c / b] : c === 0 ? null : [];
    const d = b * b - 4 * a * c;
    if (d > 0) return [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)];
    return d === 0 ? [-b / (2 * a)] : [];
  }
  function draw(t, boom = 0, label = "") {
    sky.redraw((g, W, H) => {
      const X = (x) => ((x - W0) / (W1 - W0)) * W, Y = (y) => ((H1 - y) / (H1 - H0)) * H;
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#27327a"); gr.addColorStop(1, "#6b4ea8");
      round(g, 0, 0, W, H, 26, gr);
      g.fillStyle = "#fff";
      for (let i = 0; i < 24; i++) g.fillRect((i * 137) % W, (i * 71) % (H * 0.7), 3, 3);
      g.lineWidth = 7; g.strokeStyle = "#7fe08a";
      g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
      fit(g, "mặt đất y = 0", W * 0.84, Y(0) + H * 0.055, W * 0.3, H * 0.06, "#c9ffd2");
      /* đường bay: nét đứt mờ cả đường, nét liền tới chỗ pháo đang bay */
      const path = (to, style, dash, width) => {
        g.strokeStyle = style; g.setLineDash(dash); g.lineWidth = width; g.beginPath();
        for (let i = 0; i <= 120 * to; i++) { const x = W0 + ((W1 - W0) * i) / 120; i ? g.lineTo(X(x), Y(f(x))) : g.moveTo(X(x), Y(f(x))); }
        g.stroke(); g.setLineDash([]);
      };
      path(1, "rgba(255,255,255,.45)", [12, 14], 4);
      if (t > 0) {
        path(t, "#ffd23f", [], 8);
        const x = W0 + (W1 - W0) * t;
        g.fillStyle = "#fff"; g.beginPath(); g.arc(X(x), Y(f(x)), 11, 0, 7); g.fill();
      }
      const r = roots();
      if (boom > 0) {
        const at = r === null ? [-2, 0, 2, 4] : r;
        at.forEach((x, k) => {
          const px = X(x), py = Y(0), col = ["#ff6b8a", "#7ff0c0", "#ffd23f", "#8fd3ff"][k % 4];
          g.strokeStyle = col; g.lineWidth = 7;
          for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6, r0 = 18 * boom, r1 = 54 * boom;
            g.beginPath(); g.moveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0); g.lineTo(px + Math.cos(a) * r1, py + Math.sin(a) * r1); g.stroke();
          }
          g.fillStyle = "#fff"; g.beginPath(); g.arc(px, py, 10, 0, 7); g.fill();
        });
      }
      if (label) { round(g, W * 0.12, 12, W * 0.76, H * 0.13, H * 0.06, "rgba(10,16,50,.85)"); fit(g, label, W / 2, 14 + H * 0.065, W * 0.7, H * 0.085, "#fff"); }
    });
  }
  const eq = () => `y = ${cur.a}x² + ${cur.b}x + ${cur.c}`.replace(/\+ -/g, "- ");
  s.set = (p) => {
    cur = { a: p.a, b: p.b, c: p.c };
    who.mood("");
    draw(0, 0, eq());
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(0);
    await tween(1100, (k) => draw(k, 0, eq()), (k) => k);
    if (!env.live(me)) return null;
    /* dòng cuối cùng Python chạy là dòng print của đúng nhánh */
    const last = res.trace.filter((x) => x.act?.name === "print").pop();
    env.line(last ? last.line : -1);
    const r = roots(), kind = r === null ? "all" : String(r.length);
    const head = kind === "all" ? "Cả đường nằm trên đất" : kind === "0" ? "✗ Không chạm đất: xịt" : `${kind} điểm chạm đất`;
    sfx[r && !r.length ? "off" : "win"]();
    await tween(600, (k) => draw(1, k, head));
    if (!env.live(me)) return null;
    who.mood(r && !r.length ? "bad" : "ok");
    if (p.a !== 0) seen.add(kind);
    const left = ["2", "1", "0"].filter((k) => !seen.has(k));
    const why = p.a === 0 ? (kind === "1" ? "a = 0: đường thẳng, một nghiệm." : kind === "0" ? "a = 0, b = 0, c khác 0: vô nghiệm." : "a = b = c = 0: vô số nghiệm.")
      : kind === "2" ? "delta > 0: hai nghiệm, nổ hai chỗ." : kind === "1" ? "delta = 0: nghiệm kép, chạm một chỗ." : "delta < 0: vô nghiệm, không chạm đất.";
    const more = left.length && left.length < 3 ? ` Còn kiểu ${left.join(", ")} điểm.` : "";
    return { ok: !left.length, out: "in ra: " + res.output.trim(), cap: why + more };
  };
  return s;
}
