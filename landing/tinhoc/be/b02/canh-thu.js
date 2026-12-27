/* Cảnh 3: bốn thí nghiệm (gõ phím, đẩy chuột, che màn, nút nguồn). Cảnh 4: thêm loa và máy in. */
import { THREE, shape, ghostColor } from "../core/world.js";
import { monitor, tower, keyboard, mouse, speaker, printer, desktop, CASE } from "../core/models-pc.js";
import { cloth, table } from "../core/models-things.js";
import { smile, letters, pointer, bitFace } from "../core/draw2d.js";

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.3, -2.8, 1.75, 2.0, 3.2] : [-2.6, -0.3, -1.3, 2.6, 1.9, 1.6], { yaw: 0, pitch: tall ? 0.75 : 0.55, lift: tall ? 0.1 : 0.22 }, true);
  ctx.add(table(tall ? 3.6 : 5.2, tall ? 6.0 : 3), 0, 0, tall ? 0.3 : 0.1);
  const P = tall
    ? { man: [-0.45, 0, -2.0], than: [1.1, 0, -1.6], phim: [-0.4, 0, 0.1], chuot: [0.95, 0, 1.5], khan: [-1.0, 0, 2.5] }
    : { man: [-0.35, 0, -0.75], than: [1.6, 0, -0.55], phim: [-0.55, 0, 0.65], chuot: [1.0, 0, 1.05], khan: [-2.05, 0, 0.1] };
  const man = monitor(), than = tower(), phim = keyboard(), chuot = mouse(CASE.blue);
  than.scale.setScalar(1.05); phim.scale.setScalar(0.92);
  ctx.add(man, ...P.man); ctx.add(than, ...P.than); ctx.add(phim, ...P.phim); ctx.add(chuot, ...P.chuot);
  const kh = cloth(), khScale = tall ? 0.95 : 1;
  kh.scale.setScalar(khScale);
  ctx.add(kh, ...P.khan);

  const st = ctx.mem("s3", () => ({ on: true, covered: false, text: "", u: 0.35, v: 0.35, mode: "smile", moved: 0, tried: new Set() }));
  const paint = () => {
    than.userData.power(st.on);
    if (!st.on) return man.userData.show(null);
    if (st.mode === "text") man.userData.show((g, W, H) => letters(g, W, H, st.text));
    else if (st.mode === "mouse") man.userData.show((g, W, H) => pointer(g, W, H, st.u, st.v));
    else man.userData.show(smile);
  };
  const mark = async (k) => {
    st.tried.add(k);
    if (st.tried.size === 4 && st.on && !st.covered) { await ctx.voiceDone(); ctx.done(); }
  };
  paint();
  if (!st.on) ctx.bit.mood("sleepy", 600000);
  ctx.say("s3");
  ctx.touch.add({ key: "manhinh", obj: man, r: 0.8, off: [0, 0.85, 0.1], label: "Màn hình", target: true, bob: false, tap() { if (st.covered) uncover(); else ctx.squash(man, 0.1); } });
  ctx.touch.add({
    key: "banphim", obj: phim, r: 0.68, off: [0, 0.2, 0], label: "Bàn phím",
    tap() {
      ctx.squash(phim, 0.25, 300);
      ctx.sfx.tick();
      if (!st.on) return ctx.say("tat");
      const ABC = "BITEMVUI";
      st.text = st.text.length >= 6 ? "" : st.text + ABC[st.text.length];
      st.mode = "text";
      paint();
      if (st.text.length === 1) ctx.say("go");
      if (st.text.length >= 3) mark("phim");
    },
  });
  const point = (x, z) => {
    const px = Math.max(P.chuot[0] - 0.55, Math.min(P.chuot[0] + 0.55, x)), pz = Math.max(P.chuot[2] - 0.15, Math.min(P.chuot[2] + 0.45, z));
    chuot.position.set(px, 0, pz);
    st.u = 0.05 + ((px - P.chuot[0] + 0.55) / 1.1) * 0.75;
    st.v = 0.05 + ((pz - P.chuot[2] + 0.4) / 0.85) * 0.6;
    if (!st.on) return;
    if (st.mode !== "mouse") ctx.say("lac");
    st.mode = "mouse";
    paint();
    if (++st.moved >= 3) mark("chuot");
  };
  ctx.touch.add({
    key: "chuot", obj: chuot, r: 0.5, off: [0, 0.2, 0], label: "Chuột", bob: true,
    move(w) { point(w.x, P.chuot[2] + (P.chuot[1] - w.y) * 1.4); },
    async tap() {
      for (const [dx, dz] of [[-0.45, -0.2], [0.4, 0.25], [0, 0]]) {
        if (!ctx.alive()) return;
        await ctx.fly(chuot, [P.chuot[0] + dx, 0, P.chuot[2] + dz], 240, 0.05);
        point(P.chuot[0] + dx, P.chuot[2] + dz);
      }
    },
  });
  /* khăn: đang che thì chạm vào khăn (hay màn hình) để bỏ ra, chưa che thì kéo hoặc chạm-chạm tới màn hình */
  const onScreen = [P.man[0], 0.5, P.man[2] + 0.18];
  const cover = () => {
    st.covered = true;
    kh.scale.set(1.65, 1.2, 1);
    const it = ctx.touch.get("khan");
    it.bob = false;
    it.drop = null;
    it.tap = uncover;
  };
  function uncover() {
    if (!st.covered) return;
    st.covered = false;
    kh.scale.setScalar(khScale);
    const it = ctx.touch.get("khan");
    it.drop = drop;
    it.tap = null;
    ctx.fly(kh, P.khan, 420, 0.5);
    ctx.say("mo_khan");
    mark("khan");
  }
  async function drop(to) {
    if (to !== "manhinh" || st.covered) return false;
    st.covered = true;
    await ctx.fly(kh, onScreen, 320, 0.2);
    if (!ctx.alive()) return;
    cover();
    ctx.say("che");
    ctx.bit.mood("wow");
  }
  ctx.touch.add({ key: "khan", obj: kh, r: 0.55, off: [0, 0.4, 0], label: "Khăn che", drop });
  if (st.covered) { kh.position.set(...onScreen); cover(); }
  /* nút nguồn trên thân máy: bấm thì cả máy ngủ, bấm lại thì thức */
  ctx.touch.add({
    key: "nut", obj: than, r: 0.3, off: [0, 0.52, 0.47], label: "Nút nguồn", bob: false,
    tap() {
      st.on = !st.on;
      ctx.squash(than, 0.1, 300);
      paint();
      ctx.say(st.on ? "thuc" : "tat");
      if (st.on) { ctx.sfx.power(); ctx.bit.mood("wow", 900); mark("nguon"); }
      else { ctx.sfx.off(); ctx.bit.mood("sleepy", 600000); }
    },
  });
  ctx.touch.hint(() => {
    if (st.covered) return ["khan"];
    if (!st.on) return ["nut"];
    if (!st.tried.has("phim")) return ["banphim"];
    if (!st.tried.has("chuot")) return ["chuot"];
    if (!st.tried.has("khan")) return ["khan", "manhinh"];
    return !st.tried.has("nguon") && ["nut"];
  });
}

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.3, -3.0, 1.75, 2.1, 3.6] : [-2.7, -0.3, -1.2, 2.7, 2.0, 1.6], { yaw: 0, pitch: tall ? 0.75 : 0.52, lift: tall ? 0.1 : 0.22 }, true);
  ctx.add(table(tall ? 3.6 : 5.4, tall ? 6.4 : 2.9), 0, 0, tall ? 0.6 : 0.1);
  const pc = desktop(CASE.grey);
  pc.scale.setScalar(tall ? 1.05 : 0.95);
  ctx.add(pc, 0, 0, tall ? -2.1 : -0.55);
  pc.userData.show(smile);
  pc.userData.power(true);
  ctx.touch.add({ key: "may", obj: pc, r: 0.8, off: [0, 0.7, 0], label: "Chiếc máy", bob: false, under: true, tap: () => ctx.squash(pc, 0.1) });
  const P = tall
    ? { loa: [-0.95, 0, 0.1], in: [0.75, 0, 0.15], sloa: [-0.95, 0, 3.0], sin: [0.75, 0, 3.0] }
    : { loa: [-2.0, 0, -0.35], in: [1.95, 0, -0.3], sloa: [-0.9, 0, 0.95], sin: [0.9, 0, 0.95] };
  const loa = speaker(), may = printer();
  ctx.add(loa, ...P.sloa);
  ctx.add(may, ...P.sin);
  const mat = new THREE.MeshBasicMaterial({ color: ghostColor(), transparent: true, opacity: 0.3, depthWrite: false });
  const ghost = (make, at) => {
    const g = make();
    g.traverse((o) => { if (o.isMesh) { o.material = mat; o.renderOrder = 3; } });
    return ctx.add(g, ...at);
  };
  const g1 = ghost(speaker, P.loa), g2 = ghost(printer, P.in);
  g2.userData.sheet.visible = false;
  const got = ctx.mem("got", () => new Set()), placed = ctx.mem("placed", () => new Set());
  const finish = async (k) => { got.add(k); if (got.size === 2) { await ctx.voiceDone(); ctx.done(); } };
  const notes = () => {
    [523, 659, 784].forEach((f, i) => ctx.later(i * 160, () => {
      const n = shape((b) => { b.ball(0, 0, 0, 0.11, ["#ff5d73", "#ffc53d", "#3ec46d"][i], { ky: 0.8, glow: 0.6 }); b.box(0.09, 0.2, 0, 0.04, 0.4, 0.04, "#35436e", { r: 0.01 }); });
      ctx.add(n, loa.position.x, 1.2, loa.position.z);
      ctx.sfx.tick();
      ctx.squash(loa, 0.2, 260);
      ctx.tween(900, (k, raw) => { n.position.set(loa.position.x + Math.sin(raw * 6 + i) * 0.35, 1.2 + raw * 1.1, loa.position.z); n.scale.setScalar(1 - raw * raw);
        }).then(() => n.removeFromParent());
    }));
    ctx.later(520, () => ctx.sfx.win());
  };
  const play = () => { notes(); ctx.say("loa"); ctx.bit.cheer(); finish("loa"); };
  let printing = false;
  const print = async () => {
    if (printing) return;
    printing = true;
    const s = may.userData.sheet;
    ctx.sfx.fizz();
    ctx.squash(may, 0.14);
    s.redraw((g, W, H) => bitFace(g, W, H, "#fff"));
    s.visible = true;
    ctx.say("in");
    await ctx.tween(1200, (k) => { s.position.set(0, 0.27 + 0.62 * k * k, 0.43 + 0.55 * k); s.scale.setScalar(0.5 + 0.55 * k); s.rotation.x = -0.25 * k; }, ctx.ease.out);
    ctx.bit.cheer();
    printing = false;
    finish("in");
  };
  ctx.say("s4");
  const add = (key, obj, ghostObj, at, r, y, label, after) => {
    ctx.touch.add({ key: "o-" + key, obj: ghostObj, r, off: [0, y, 0], label: "Chỗ đặt " + label.toLowerCase(), target: true, bob: false });
    ctx.touch.add({
      key, obj, r: r * 0.9, off: [0, y, 0], label,
      async drop(to) {
        if (to !== "o-" + key) return false;
        ctx.touch.off(key);
        ctx.touch.off("o-" + key);
        placed.add(key);
        await ctx.fly(obj, at, 380, 0.4);
        if (!ctx.alive()) return;
        ghostObj.visible = false;
        ctx.sfx.power();
        ctx.squash(obj, 0.18);
        after();
      },
    });
  };
  const liveLoa = () => ctx.touch.add({ key: "loa", obj: loa, r: 0.55, off: [0, 0.55, 0], label: "Loa", tap: play });
  const liveIn = () => ctx.touch.add({ key: "mayin", obj: may, r: 0.7, off: [0, 0.4, 0], label: "Máy in", tap: print });
  if (placed.has("loa")) { loa.position.set(...P.loa); g1.visible = false; liveLoa(); }
  else add("loa", loa, g1, P.loa, 0.55, 0.55, "Loa", () => { play(); liveLoa(); });
  if (placed.has("mayin")) {
    may.position.set(...P.in);
    g2.visible = false;
    if (got.has("in")) { const s = may.userData.sheet; s.redraw((g, W, H) => bitFace(g, W, H, "#fff")); s.visible = true; s.position.set(0, 0.89, 0.98);
      s.scale.setScalar(1.05); s.rotation.x = -0.25; }
    liveIn();
  } else add("mayin", may, g2, P.in, 0.7, 0.4, "Máy in", () => { ctx.say("maycin"); liveIn(); });
  ctx.touch.hint(() => {
    if (ctx.touch.get("o-loa")) return ["loa", "o-loa"];
    if (ctx.touch.get("o-mayin")) return ["mayin", "o-mayin"];
    return !got.has("in") && ["mayin"];
  });
}
