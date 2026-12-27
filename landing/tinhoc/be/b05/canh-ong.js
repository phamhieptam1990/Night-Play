/* Cảnh 3: kéo ong theo đường cong về tổ. Dung sai rộng; buông tay thì ong đợi tại chỗ; chạm ong hay hoa phía trước thì ong tự bay tới. */
import { THREE, shape, group } from "../core/world.js";
import { bee, hive, flower } from "../core/models-more.js";

const N = 120, STOP = [0.36, 0.7, 1];

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, -0.75, -0.6, 1.7, 3.9, 0.5] : [-3.1, -0.75, -0.6, 3.1, 2.6, 0.5], { yaw: 0, pitch: 0.12, lift: 0.08 }, true, { san: true });
  const way = tall
    ? [[-1.15, -0.1], [0.55, 0.35], [0.9, 1.15], [-0.35, 1.7], [-0.85, 2.55], [0.15, 3.15], [1.05, 2.9]]
    : [[-2.6, 0.15], [-1.65, 1.6], [-0.65, 1.35], [0.0, 0.35], [0.95, 0.4], [1.5, 1.55], [2.55, 1.25]];
  const curve = new THREE.CatmullRomCurve3(way.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const pts = curve.getSpacedPoints(N);
  const at = (p) => pts[Math.round(p * N)];
  const st = ctx.mem("s3", () => ({ p: 0, next: 0 }));
  const dots = [];
  for (let i = 4; i < N - 4; i += 5) {
    const d = ctx.add(group(shape((b) => b.ball(0, 0, 0, 0.085, "#ffd23f", { glow: 0.7 }))), pts[i].x, pts[i].y, -0.1);
    dots.push([i / N, d]);
  }
  const HOA = STOP.slice(0, 2).map((p, i) => ctx.add(flower(i ? "#a98bff" : "#ff8fd0"), at(p).x, at(p).y, -0.18));
  HOA.forEach((h) => h.scale.setScalar(1.15));
  const nest = ctx.add(hive(), at(1).x, at(1).y - 0.55, -0.35);
  const ong = ctx.add(bee(), at(st.p).x, at(st.p).y, 0.15);
  ong.scale.setScalar(1.1);
  let flying = false, dragged = false, told = 0;
  const place = (p) => {
    const q = at(p), ahead = at(Math.min(1, p + 0.03));
    ong.position.set(q.x, q.y, 0.15);
    ong.rotation.y = ahead.x < q.x - 0.01 ? Math.PI : 0;
    dots.forEach(([k, d]) => (d.visible = k > p));
  };
  async function reach(p) {
    st.p = p;
    place(p);
    while (st.next < STOP.length && p >= STOP[st.next] - 0.02) {
      const i = st.next++;
      ctx.touch.off(i < 2 ? "hoa" + (i + 1) : "to");
      if (i < 2) {
        ctx.sfx.clack(true);
        ctx.squash(HOA[i], 0.4);
        ctx.say("hoa");
        ctx.bit.mood("happy", 900);
        continue;
      }
      st.p = 1;
      place(1);
      ctx.touch.off("ong");
      ctx.sfx.win();
      ctx.squash(nest, 0.2);
      ctx.say("veto");
      await ctx.voiceDone();
      ctx.done();
    }
  }
  /* chạm: bay dọc đường tới chặng kế */
  async function hop() {
    if (flying || st.p >= 1) return;
    flying = true;
    const a = st.p, b = STOP[st.next];
    await ctx.tween(900, (k) => place(a + (b - a) * k));
    flying = false;
    if (ctx.alive()) reach(b);
  }
  ctx.tick((dt, t) => {
    ong.userData.wings.forEach((w, i) => (w.rotation.x = Math.sin(t * 30 + i) * 0.5));
    if (st.p < 1) ong.position.y = at(st.p).y + (flying || dragged ? 0 : Math.sin(t * 3) * 0.04);
  });
  STOP.forEach((p, i) => {
    if (i < st.next) return;
    const obj = i < 2 ? HOA[i] : nest;
    ctx.touch.add({ key: i < 2 ? "hoa" + (i + 1) : "to", obj, r: 0.42, off: [0, i < 2 ? 0 : 0.6, 0], label: i < 2 ? "Bông hoa" : "Tổ ong", bob: false, chong: true, // ong bay vào đậu trên hoa/tổ: chồng nhau là đúng ý
      tap() { if (st.next === i) hop(); else ctx.squash(obj, 0.3); } });
  });
  if (st.p < 1) {
    ctx.touch.add({
      key: "ong", obj: ong, r: 0.42, label: "Chú ong", bob: false,
      move(w) {
        if (flying || st.p >= 1) return;
        dragged = true;
        /* điểm gần ngón tay nhất trong đoạn ngay phía trước, lệch tới 1,2 đơn vị vẫn tính */
        let best = -1, bd = 1.2;
        for (let i = Math.round(st.p * N); i <= Math.min(N, Math.round(st.p * N) + 26); i++) {
          const d = Math.hypot(pts[i].x - w.x, pts[i].y - w.y);
          if (d < bd) { best = i; bd = d; }
        }
        if (best > st.p * N) reach(best / N);
      },
      moveEnd() {
        dragged = false;
        if (st.p < 1 && performance.now() - told > 4000) { told = performance.now(); ctx.say("doi"); }
      },
      tap: hop,
    });
  }
  place(st.p);
  ctx.probe(() => pts.map((q) => ctx.world.stage.project(q.x, q.y, 0.15)));
  ctx.say("s3");
  ctx.touch.hint(() => st.p < 1 && ["ong", st.next < 2 ? "hoa" + (st.next + 1) : "to"]);
}
