/* Đơn lát sàn: mỗi lần Cắt là một vòng while: cắt hết ô vuông cạnh b khỏi sàn a × b, còn lại b × (a % b). */
import { panel, round, fit, tween } from "../core/kit-nha-may.js";
import { mesh } from "../core/fn-room.js";
import { board, buddy } from "../core/order-kit.js";
import { yard, truck } from "./yard.js";

const COL = ["#ff8a5c", "#5ac8fa", "#ffd23f", "#b08cff", "#7ad66b"];

export function floorScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const PW = 3.8, PH = 2.5;
  const plan = panel(PW, PH, null, { px: 190 });
  plan.rotation.x = -0.72;
  plan.position.set(0, 0.92, -0.05);
  s.group.add(plan);
  const sign = board(mat, 2.7, 0.56, { frame: "#1f5f8b" });
  sign.group.position.set(0.1, 2.45, -0.7);
  s.group.add(sign.group);
  s.group.add(mesh(mat, (b) => { for (const x of [-1.0, 1.2]) b.cyl(x, 1.1, -0.82, 0.04, 0.04, 2.2, "#8f9aa3"); }));
  const who = buddy(mat, { body: "#ffc233", hat: "#0e7c6b" });
  who.group.position.set(-1.75, 0, 0.9);
  who.group.scale.setScalar(0.62);
  s.group.add(who.group);
  const car = truck(s, mat, { x: 1.65, z: 1.0, k: 0.52 });
  s.box = [-2.0, -0.3, -0.8, 2.0, 2.75, 1.2];
  s.view = { yaw: 0, pitch: 0.34 };
  let A = 48, B = 18, a = 48, b = 18, steps = [], tiles = 0;
  /* vẽ: steps = các lượt đã cắt [{x, y, side, count, along}] theo đơn vị sàn A × B */
  function draw(grow = 1, done = 0) {
    plan.redraw((g, W, H) => {
      const k = Math.min((W - 20) / A, (H - 20) / B), ox = (W - A * k) / 2, oy = (H - B * k) / 2;
      round(g, ox - 8, oy - 8, A * k + 16, B * k + 16, 12, "#ffffff");
      g.fillStyle = "#dbe7ee"; g.fillRect(ox, oy, A * k, B * k);
      steps.forEach((st, i) => {
        for (let j = 0; j < st.count; j++) {
          const x = ox + (st.x + (st.along ? j * st.side : 0)) * k, y = oy + (st.y + (st.along ? 0 : j * st.side)) * k, w = st.side * k;
          const e = i === steps.length - 1 ? grow : 1;
          g.fillStyle = COL[i % COL.length]; g.fillRect(x + (w * (1 - e)) / 2, y + (w * (1 - e)) / 2, w * e, w * e);
          g.strokeStyle = "#123c34"; g.lineWidth = 4; g.strokeRect(x, y, w, w);
          if (!done && e > 0.6) fit(g, String(st.side), x + w / 2, y + w / 2, w * 0.8, Math.min(w * 0.5, 54), "#10222b");
        }
      });
      if (done) {
        const side = a * k;
        g.strokeStyle = "#0b3d2e"; g.lineWidth = 5;
        for (let i = 0; i * a < A; i++) for (let j = 0; j * a < B; j++) {
          if ((i + j) / (A / a + B / a) > done) continue;
          g.fillStyle = (i + j) % 2 ? "#7ff0c0" : "#2fc98a"; g.fillRect(ox + i * side, oy + j * side, side, side);
          g.strokeRect(ox + i * side, oy + j * side, side, side);
        }
        if (done >= 1) { round(g, W / 2 - 170, H / 2 - 40, 340, 80, 40, "#0c5c46"); fit(g, `✓ ô ${a} × ${a}`, W / 2, H / 2 + 3, 310, 52, "#fff"); }
      } else {
        g.strokeStyle = "#a80f35"; g.lineWidth = 6; g.setLineDash([14, 10]);
        const r = rest();
        if (r) g.strokeRect(ox + r.x * k, oy + r.y * k, r.w * k, r.h * k);
        g.setLineDash([]);
      }
    });
  }
  /* mảnh chưa lát: cạnh dài a, cạnh ngắn b */
  let at = { x: 0, y: 0, wide: true };
  const rest = () => (b === 0 ? null : { x: at.x, y: at.y, w: at.wide ? a : b, h: at.wide ? b : a });
  const vars = () => env.code.vars(`<span class="printed">a = ${a} · b = ${b}</span>`);
  s.set = (p) => {
    A = a = p.a; B = b = p.b;
    steps = [];
    tiles = 0;
    at = { x: 0, y: 0, wide: true };
    car.home();
    who.mood("");
    sign.set([[`ĐƠN SÀN ${A} × ${B}`]]);
    draw();
  };
  s.run = async (p, res, me) => {
    if (b === 0) { s.set(p); vars(); }
    const q = Math.floor(a / b), r = a % b, side = b;
    env.line(1);
    steps.push({ x: at.x, y: at.y, side, count: q, along: at.wide });
    tiles += q;
    if (at.wide) at = { x: at.x + q * side, y: at.y, wide: false };
    else at = { x: at.x, y: at.y + q * side, wide: true };
    [a, b] = [b, r];
    env.line(2);
    sfx.clack(1);
    await tween(520, (k) => draw(k));
    if (!env.live(me)) return null;
    vars();
    const keep = `<span class="printed">a = ${a} · b = ${b}</span>`;
    if (b !== 0) return { ok: false, out: keep, cap: `Cắt ${q} ô cạnh ${side}, còn dải ${side} × ${r}. Cắt tiếp!` };
    env.line(3);
    await env.wait(500);
    if (!env.live(me)) return null;
    await tween(900, (k) => draw(1, k), (k) => k);
    if (!env.live(me)) return null;
    who.mood("ok");
    sign.set([[`✓ ƯCLN(${A}, ${B}) = ${a}`, "#0c6b3a"]]);
    await car.go(env);
    if (!env.live(me)) return null;
    env.line(-1);
    return { ok: true, out: "in ra: " + res.output.trim(), cap: `b = 0: ô to nhất cạnh ${a}, lát kín sàn.` };
  };
  return s;
}
