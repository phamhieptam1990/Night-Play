/* Cảnh 2: phòng tối, mở rèm và bật đèn (ba nguồn sáng). Cảnh 3: nhìn xa ra cửa sổ, chạm đếm năm con chim. */
import { shape, group, isDark } from "../core/world.js";
import { table } from "../core/models-things.js";
import { deskLamp, bird, flat } from "../core/models-more.js";
import { star } from "../core/draw2d.js";

const sky = (dark) => (g, W, H) => {
  g.fillStyle = dark ? "#232b66" : "#9fdcff"; g.fillRect(0, 0, W, H);
  /* U: một đơn vị tròn đều, cửa sổ cao hay rộng thì mặt trời, mây vẫn tròn */
  const U = Math.min(W, H);
  const oval = (x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
  const dot = (x, y, r, c) => oval(x, y, r, r, c);
  if (dark) {
    /* trăng lưỡi liềm và sao */
    dot(W * 0.8, H * 0.16, U * 0.09, "#ffe9a8"); dot(W * 0.8 + U * 0.035, H * 0.16 - U * 0.02, U * 0.075, "#232b66");
    for (const [x, y] of [[0.12, 0.16], [0.3, 0.08], [0.45, 0.22], [0.62, 0.09], [0.68, 0.34], [0.2, 0.42], [0.92, 0.45], [0.5, 0.55]]) dot(W * x, H * y, U * 0.012, "#fff");
  }
  else {
    dot(W * 0.82, H * 0.16, U * 0.085, "#ffd23f");
    for (const [dx, dy, r] of [[-0.085, 0.012, 0.062], [0, -0.022, 0.082], [0.09, 0.015, 0.058]]) dot(W * 0.27 + dx * U, H * 0.19 + dy * U, U * r, "#fff");
  }
  oval(W * 0.2, H + U * 0.02, W * 0.4, U * 0.24, dark ? "#2c5c55" : "#8fd68a");
  oval(W * 0.8, H + U * 0.05, W * 0.45, U * 0.28, dark ? "#24504b" : "#6cc56f");
};
/* cửa sổ w x h, gốc ở mép dưới giữa */
function bigWindow(w, h, dark) {
  const g = group(shape((b) => {
    for (const s of [-1, 1]) b.box(s * (w / 2 + 0.06), h / 2, 0, 0.14, h + 0.26, 0.16, "#ffffff", { r: 0.03 });
    b.box(0, h + 0.06, 0, w + 0.26, 0.14, 0.16, "#ffffff", { r: 0.03 });
    b.box(0, -0.06, 0.06, w + 0.4, 0.14, 0.3, "#ffffff", { r: 0.03 });
  }));
  const view = flat(w, h, sky(dark), 120);
  view.position.set(0, h / 2, -0.03);
  g.add(view);
  return g;
}
const drape = (w, h) => group(shape((b) => {
  const n = 4;
  for (let i = 0; i < n; i++) b.cyl(-w / 2 + (i + 0.5) * (w / n), h / 2, 0, w / n * 0.62, w / n * 0.66, h, i % 2 ? "#ff6f91" : "#ff8aa8", { seg: 12 });
}));

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, -0.75, -1.2, 1.7, 3.6, 3.4] : [-2.8, -0.75, -0.9, 2.8, 2.6, 1.3], { yaw: 0, pitch: tall ? 0.45 : 0.24, lift: tall ? 0.08 : 0.18 }, true, { trong: true });
  const st = ctx.mem("s2", () => ({ on: new Set() }));
  const w = tall ? 2.4 : 2.2, wy = tall ? 1.15 : 0.55, wx = tall ? 0 : -0.3, h = tall ? 2.4 : 1.7;
  const win = ctx.add(bigWindow(w, h, isDark()), wx, wy, -0.75);
  const half = [-1, 1].map((s) => ctx.add(drape(w / 2 + 0.05, h + 0.1), wx + s * (w / 4), wy - 0.04, -0.55));
  ctx.add(table(tall ? 3.4 : 4.6, tall ? 3.2 : 1.5), 0, 0, tall ? 1.6 : 0.35);
  const lamp = ctx.add(deskLamp(), tall ? 0.85 : 1.9, 0, tall ? 2.7 : 0.5);
  lamp.scale.setScalar(tall ? 1.35 : 1.15);
  const starPos = tall ? [-0.9, 0, 2.7] : [-2.0, 0, 0.45];
  const sl = ctx.add(group(shape((b) => b.cyl(0, 0.08, 0, 0.3, 0.34, 0.16, "#a98bff", { seg: 20 }))), ...starPos);
  const face = flat(0.9, 0.9, (g, W) => star(g, W / 2, W / 2, W * 0.46, "#7a83a8"));
  face.position.set(0, 0.6, 0.02);
  sl.add(face);
  const LEVEL = [0.62, 0.42, 0.22, 0];
  const apply = (k, quick) => {
    if (k === "rem") {
      const to = (s) => ({ x: wx + s * (w / 2 + 0.05), k: 0.3 });
      half.forEach((o, i) => { const s = i ? 1 : -1, a = o.position.x, b = to(s); 
        if (quick) { o.position.x = b.x; o.scale.x = b.k; }
        else ctx.tween(600, (t) => { o.position.x = a + (b.x - a) * t; o.scale.x = 1 - (1 - b.k) * t; }); });
      win.children.at(-1).redraw(sky(isDark()));
    }
    if (k === "den") lamp.userData.light(true);
    if (k === "densao") face.redraw((g, W) => star(g, W / 2, W / 2, W * 0.46, "#ffd23f"));
  };
  const light = async (k) => {
    if (st.on.has(k)) return ctx.squash(k === "den" ? lamp : sl, 0.2);
    st.on.add(k);
    ctx.touch.get(k).bob = false;
    ctx.sfx.power();
    apply(k);
    ctx.dim(LEVEL[st.on.size]);
    ctx.say(k);
    if (st.on.size < 3) return;
    ctx.bit.mood("wow", 1400);
    await ctx.voiceDone();
    ctx.say("sang");
    await ctx.voiceDone();
    ctx.done();
  };
  ctx.say("s2");
  ctx.touch.add({ key: "rem", obj: half[0], r: 0.55, off: [w / 4, h / 2, 0.1], box: [w * 0.85, h * 0.8], under: true, label: "Rèm cửa", bob: false, tap: () => light("rem") });
  ctx.touch.add({ key: "den", obj: lamp, r: 0.45, off: [0, 0.7, 0], label: "Đèn bàn", bob: !st.on.has("den"), tap: () => light("den") });
  ctx.touch.add({ key: "densao", obj: sl, r: 0.45, off: [0, 0.5, 0], label: "Đèn ngôi sao", bob: !st.on.has("densao"), tap: () => light("densao") });
  st.on.forEach((k) => apply(k, true));
  ctx.dim(LEVEL[st.on.size]);
  if (st.on.size < 3) ctx.bit.mood("squint", 600000);
  ctx.tick(() => { if (st.on.size === 3 && !st.awake) { st.awake = true; ctx.bit.mood("happy", 1500); } });
  ctx.touch.hint(() => { const k = ["rem", "den", "densao"].find((x) => !st.on.has(x)); return k && [k]; });
}

const SO = ["mot", "hai", "ba", "bon", "nam"];
export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.6, -0.9, 1.75, 5.4, 0.8] : [-2.9, -0.6, -0.9, 2.9, 2.5, 0.8], { yaw: 0, pitch: 0.12, lift: 0.1 }, true, { trong: true });
  const w = tall ? 3.2 : 5.0, h = tall ? 5.0 : 2.35;
  ctx.add(bigWindow(w, h, isDark()), 0, tall ? 0.2 : 0, -0.6);
  const seen = ctx.mem("seen", () => []);
  const AT = tall
    ? [[-0.85, 4.7], [0.8, 3.7], [-0.3, 2.7], [-1.0, 0.8], [0.85, 1.2]]
    : [[-1.9, 1.6], [-0.95, 0.9], [0.05, 1.75], [1.0, 0.85], [1.95, 1.55]];
  const perch = (i) => [(i - 2) * (w / 5.4), tall ? 0.46 : 0.26, -0.3];
  const COLOR = ["#ff6f7f", "#ffb13d", "#a98bff", "#4cb2fa", "#3ec46d"];
  const tag = (i) => {
    const n = flat(0.34, 0.34, (g, W) => {
      g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, W / 2, W * 0.48, 0, 7); g.fill();
      g.fillStyle = "#17305c"; g.font = `900 ${W * 0.66}px ui-rounded, system-ui`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, W / 2, W * 0.54);
    });
    ctx.add(n, perch(i)[0], perch(i)[1] + 0.45, -0.25);
  };
  const birds = AT.map(([x, y], i) => {
    const b = ctx.add(bird(COLOR[i]), x, y, -0.3);
    b.scale.setScalar(tall ? 1.05 : 1.1);
    const sat = seen.indexOf(i);
    if (sat >= 0) { b.position.set(...perch(sat)); tag(sat); }
    else {
      ctx.touch.add({
        key: "chim" + i, obj: b, r: 0.34, label: "Con chim " + (i + 1), bob: false,
        async tap() {
          const at = seen.length;
          seen.push(i);
          ctx.touch.off("chim" + i);
          ctx.say(SO[at]);
          ctx.sfx.tick();
          await ctx.fly(b, perch(at), 700, 0.6);
          if (!ctx.alive()) return;
          tag(at);
          if (at !== 4) return;
          await ctx.voiceDone();
          ctx.say("xa");
          ctx.bit.mood("happy", 1600);
          await ctx.voiceDone();
          ctx.done();
        },
      });
    }
    return b;
  });
  ctx.tick((dt, t) => birds.forEach((b, i) => {
    b.userData.wing.rotation.x = Math.sin(t * 9 + i) * 0.7;
    if (seen.includes(i)) return;
    b.position.x = AT[i][0] + Math.sin(t * 0.9 + i * 2) * 0.16;
    b.position.y = AT[i][1] + Math.sin(t * 1.7 + i) * 0.1;
  }));
  ctx.say("s3");
  ctx.touch.hint(() => { const i = AT.findIndex((_, k) => !seen.includes(k)); return i >= 0 && ["chim" + i]; });
}
