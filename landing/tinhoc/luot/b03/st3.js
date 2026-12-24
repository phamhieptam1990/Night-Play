/* Trạm 3: kéo chiều cao bạn thợ. Máy Nguyên gọt mất phần lẻ (int), máy Thực giữ nguyên (float). */
import { machine, built, panel, fit, blob, fly, squash, tween, wait, puffs } from "../core/kit-nha-may.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";

const M1 = 1.6, vi = (h) => h.toFixed(2).replace(".", ",");

/* bạn thợ: thân co giãn theo chiều cao (mét), đầu nằm trên đỉnh */
export function worker(mat, color) {
  const g = new THREE.Group();
  const body = built(mat, (b) => {
    for (const x of [-0.14, 0.14]) b.cyl(x, 0.2, 0, 0.11, 0.13, 0.4, "#274b57", { seg: 10 });
    b.cyl(0, 0.68, 0, 0.26, 0.32, 0.6, color, { seg: 16 });
    b.ball(0, 0.97, 0, 0.26, color, { ky: 0.5 });
  });
  const head = built(mat, (b) => {
    b.ball(0, 0, 0, 0.3, "#ffd9b0", { seg: 18, seg2: 14 });
    b.ball(0, 0.14, -0.03, 0.31, "#ffd65a", { ky: 0.62 });
    b.cyl(0, 0.12, 0.02, 0.36, 0.36, 0.05, "#ffd65a", { seg: 18 });
    for (const x of [-0.11, 0.11]) b.ball(x, -0.02, 0.28, 0.04, "#223333");
    b.torus(0, -0.1, 0.27, 0.08, 0.018, "#a4503c", { rz: Math.PI, arc: Math.PI });
  });
  const shade = blob(0.8, 0.6);
  shade.position.y = 0.015;
  g.add(body, head, shade);
  g.height = (h) => {
    const top = h * M1 - 0.28;
    body.scale.y = top / 1.07;
    head.position.y = top + 0.04;
  };
  return g;
}

export function station3(ctx) {
  const { mat, group, snd, say } = ctx;
  const me = worker(mat, "#4d94ff");
  me.position.set(-1.05, 0, 0.55);
  group.add(me);
  group.add(built(mat, (b) => {
    b.box(-1.95, 1.65, 0.2, 0.34, 3.3, 0.14, "#fff1cf", { r: 0.06 });
    for (let i = 0; i <= 20; i++) b.box(-1.95 + (i % 5 ? 0.08 : 0.04), i * M1 * 0.1 + 0.005, 0.28, i % 5 ? 0.14 : 0.24, 0.022, 0.02, "#25525c", { r: 0 });
  }));
  const tag = panel(1.3, 0.48);
  group.add(tag);
  const M = ["123", "1.5"].map((t, i) => {
    const m = machine(mat, { color: i ? "#b07cff" : "#ff9f43", ico: "plus", w: 1.3, h: 1.0, sw: 1.5, sh: 0.6 });
    m.front.redraw((g, W, H) => fit(g, t, W / 2, H / 2, W * 0.9, H * 0.62, i ? "#d9bfff" : "#ffc98a", 900, true));
    m.group.position.set(i ? 1.6 : 0.05, 0, -0.65);
    m.screen.position.y = 3.25;
    group.add(m.group);
    return m;
  });
  const dust = puffs(group, "#ffc98a");
  let h = 1.52, clones = [], busy = false, tried = [0, 0], grab = null;

  function paint() {
    me.height(h);
    tag.position.set(-1.0, h * M1 + 0.42, 0.7);
    tag.redraw((g, W, H) => { fit(g, vi(h) + " m", W / 2, H / 2, W * 0.95, H * 0.8, "#fff"); });
    hotMe.at.splice(0, 3, -1.05, h * M1 - 0.25, 0.8);
    hotMe.el.setAttribute("aria-valuenow", Math.round(h * 100));
    hotMe.el.setAttribute("aria-valuetext", vi(h) + " mét");
  }
  function set(v) {
    const n = Math.round(Math.max(1, Math.min(1.99, v)) * 100) / 100;
    if (n === h) return;
    h = n;
    snd("slide", n - 1);
    paint();
  }
  const hotMe = ctx.hot({
    label: "Chiều cao bạn thợ: kéo lên xuống hoặc dùng phím mũi tên", key: "tall", at: [-1.05, 2.2, 0.8], w: 1.0, h: 1.4,
    drag(e) {
      const y = ctx.world(e.clientX, e.clientY, 0.6)[1];
      if (grab === null) grab = y - h * M1;
      ctx.hint(false);
      set((y - grab) / M1);
    },
    drop() { grab = null; squash(me, 0.12); },
    tap() { squash(me, 0.12); snd("pop"); say("Kéo tớ lên xuống đi!"); },
  });
  hotMe.el.setAttribute("role", "slider");
  hotMe.el.setAttribute("aria-valuemin", 100);
  hotMe.el.setAttribute("aria-valuemax", 199);
  hotMe.el.addEventListener("pointerdown", () => (grab = null));
  hotMe.el.addEventListener("keydown", (e) => {
    const d = { ArrowUp: 0.01, ArrowRight: 0.01, ArrowDown: -0.01, ArrowLeft: -0.01, PageUp: 0.1, PageDown: -0.1 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    set(h + d);
  });
  const hots = M.map((m, i) => ctx.hot({
    label: i ? "Máy 1 chấm 5: chép bạn thợ, giữ phần lẻ" : "Máy 1 2 3: chép bạn thợ, chỉ đếm số tròn", key: "c" + i,
    at: [m.group.position.x, 0.75, 0], w: 1.35, h: 1.5, tap: () => copy(i),
  }));

  async function copy(i) {
    if (busy) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), m = M[i], x = m.group.position.x, v = i ? h : Math.trunc(h);
    if (clones[i]) group.remove(clones[i]);
    m.shake(!i);
    snd(i ? "so" : "lever");
    await wait(380);
    if (!alive()) return;
    m.print(i ? `float → ${h}` : `int(${h}) = ${v}`);
    const c = clones[i] = worker(mat, i ? "#b07cff" : "#ff9f43");
    c.height(v);
    c.position.set(x, 0.8, -0.4);
    c.scale.setScalar(0.1);
    group.add(c);
    tween(360, (k) => c.scale.setScalar(0.1 + 0.9 * k));
    await fly(c, [x, 0, 0.75], 420, 0.6);
    squash(c, 0.2);
    snd("thud");
    tried[i] = 1;
    const lost = Math.round((h - v) * 100);
    if (!i && lost) dust(x, v * M1 + 0.2, 0.9);
    setTimeout(() => alive() && snd(!i && lost ? "snip" : "grow"), 160);
    say(i ? "Máy này giữ cả phần lẻ." : lost ? `Úi! Gọt mất ${lost} phân.` : "Tròn mét nên chẳng mất gì.");
    await wait(1700);
    if (!alive()) return;
    busy = false;
    if (tried[0] && tried[1]) {
      say("Có phần lẻ: số thực. Không: số nguyên.");
      ctx.done();
    } else hots[1 - i].el.classList.add("hint");
  }
  return {
    title: "Cao một mét mấy?", intro: "Kéo tớ cao lên. Rồi bấm máy chép.",
    box: (tall) => (tall ? [-2.25, 0, -0.6, 2.4, 3.7, 0.9] : [-2.2, -0.1, 0.5, 3.1, 3.7, 0.5]),
    hots: [hotMe, ...hots],
    /* màn ngang: hai máy chép to hơn, đứng thưa ra */
    layout(tall) {
      const k = tall ? 1 : 1.35;
      M.forEach((m, i) => {
        m.group.position.x = tall ? (i ? 1.6 : 0.05) : i ? 2.2 : 0.3;
        m.group.scale.setScalar(k);
        m.screen.position.y = 3.25 / k;
        m.screen.scale.setScalar((tall ? 1 : 1.15) / k);
        hots[i].at.splice(0, 3, m.group.position.x, 0.75 * k, 0);
        hots[i].w = 1.35 * k;
        hots[i].h = 1.5 * k;
      });
    },
    enter() {
      busy = false;
      tried = [0, 0];
      clones.forEach((c) => c && group.remove(c));
      clones = [];
      M.forEach((m) => m.clear());
      h = 1.52;
      paint();
      hotMe.el.classList.add("hint");
    },
    demo: { run: (i) => copy(i), set },
    get state() { return { h, busy, tried }; },
  };
}
