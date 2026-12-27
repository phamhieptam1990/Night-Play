/* Cảnh 1: tìm nút nguồn trên ba chiếc máy (nút loa, nút sao chỉ làm trò). Cảnh 2: bấm một lần rồi chờ máy dậy. */
import { THREE, group, shape } from "../core/world.js";
import { desktop, laptop, tablet, CASE } from "../core/models-pc.js";
import { table } from "../core/models-things.js";
import { roundButton } from "../core/models-more.js";
import { powerIcon, speakerIcon, starIcon, smile, boot } from "../core/draw2d.js";

const MAY = [[desktop, CASE.blue, 1.15], [laptop, CASE.red, 1.2], [tablet, CASE.yellow, 1.1]];
/* thứ tự ba nút đổi theo máy: khoá nút -> [hình, viền, nhãn] */
const NUT = { nguon: [(g, W, H) => powerIcon(g, W, H), "#27b35a", "Nút nguồn"], loa: [speakerIcon, "#a98bff", "Nút loa"], sao: [starIcon, "#ffc53d", "Nút ngôi sao"] };
const ORDER = [["loa", "nguon", "sao"], ["nguon", "sao", "loa"], ["sao", "loa", "nguon"]];

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.6, -0.5, -0.9, 1.6, 3.0, 1.5] : [-2.3, -0.5, -0.8, 2.3, 2.1, 1.5], { yaw: 0, pitch: 0.36, lift: 0.2 }, true);
  ctx.add(table(tall ? 3.4 : 4.6, 2.4), 0, 0, 0.1);
  const st = ctx.mem("s1", () => ({ round: 0 }));
  let may = null, busy = false;
  const make = (i) => {
    const [f, c, s] = MAY[i], m = f(c);
    m.scale.setScalar(s * (tall ? 1.1 : 1));
    return ctx.add(m, 0, 0, -0.25);
  };
  const buttons = () => ORDER[Math.min(st.round, 2)].forEach((kind, i) => {
    const [draw, rim, label] = NUT[kind];
    const n = ctx.add(roundButton(draw, rim, 0.4), (i - 1) * (tall ? 1.08 : 1.35), 0.36, 1.4);
    ctx.touch.add({ key: kind, obj: n, r: 0.46, label, bob: false, tap: () => press(kind, n) });
    n.userData.key = kind;
  });
  let keys = [];
  async function press(kind, n) {
    if (busy) return;
    ctx.squash(n, 0.3, 300);
    if (kind === "loa") { ctx.sfx.meow(); ctx.say("nutloa"); ctx.bit.mood("happy"); return ctx.squash(may, 0.12); }
    if (kind === "sao") { ctx.burst(); ctx.say("nutsao"); return ctx.bit.mood("wow", 900); }
    busy = true;
    may.userData.show(smile);
    may.userData.power?.(true);
    ctx.sfx.power();
    ctx.squash(may, 0.14);
    ctx.bit.cheer();
    ctx.say("thuc");
    st.round++;
    if (st.round >= 3) {
      keys.forEach((k) => { ctx.touch.get(k)?.obj.removeFromParent(); ctx.touch.off(k); });
      return ctx.done();
    }
    await ctx.sleep(1700);
    keys.forEach((k) => { ctx.touch.get(k)?.obj.removeFromParent(); ctx.touch.off(k); });
    await ctx.tween(450, (k) => { may.position.x = -4.5 * k; });
    if (!ctx.alive()) return;
    may.removeFromParent();
    may = make(st.round);
    may.position.x = 4.5;
    await ctx.tween(450, (k) => { may.position.x = 4.5 * (1 - k); });
    if (!ctx.alive()) return;
    buttons();
    ctx.say("may2");
    busy = false;
  }
  may = make(Math.min(st.round, 2));
  keys = Object.keys(NUT);
  if (st.round < 3) buttons();
  else { may.userData.show(smile); may.userData.power?.(true); }
  ctx.say("s1");
  ctx.touch.hint(() => ctx.touch.get("nguon") && ["nguon"]);
}

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.6, -0.5, -0.9, 1.6, 3.0, 1.5] : [-2.2, -0.5, -0.8, 2.2, 2.3, 1.5], { yaw: 0, pitch: 0.34, lift: 0.2 }, true);
  ctx.add(table(tall ? 3.4 : 4.4, 2.4), 0, 0, 0.1);
  const pc = ctx.add(desktop(CASE.grey), 0, 0, -0.35);
  pc.scale.setScalar(tall ? 1.4 : 1.25);
  const st = ctx.mem("s2", () => ({ k: -1 }));
  const nut = ctx.add(roundButton((g, W, H) => powerIcon(g, W, H), "#27b35a", 0.5), tall ? 0 : 1.75, 0.5, 1.2);
  /* ba đốm chờ sáng dần */
  const dots = [0, 1, 2].map((i) => ctx.add(group(shape((b) => b.ball(0, 0, 0, 0.13, "#ffd23f", { glow: 0.8 }))), -0.4 + i * 0.4, tall ? 2.6 : 2.15, -0.35));
  dots.forEach((d) => (d.visible = false));
  let shown = -1;
  const ready = () => { pc.userData.show(smile); pc.userData.power(true); dots.forEach((d) => (d.visible = false)); };
  const run = () => {
    ctx.bit.mood("rub", 4600);
    let acc = 1;
    ctx.tick((dt) => {
      if (st.k >= 1) return;
      st.k = Math.min(1, st.k + dt / 4.5);
      acc += dt;
      dots.forEach((d, i) => { d.visible = st.k > i * 0.3; d.scale.setScalar(1 + Math.sin(st.k * 30 + i * 2) * 0.15); });
      if (acc > 0.08 && Math.abs(st.k - shown) > 0.01) { acc = 0; shown = st.k; pc.userData.show((g, W, H) => boot(g, W, H, st.k)); }
      if (st.k >= 1) {
        ready();
        ctx.sfx.win();
        ctx.bit.mood("wow", 1200);
        ctx.say("daday");
        ctx.voiceDone().then(() => ctx.done());
      }
    });
  };
  ctx.say("s2");
  ctx.touch.add({
    key: "nguon", obj: nut, r: 0.55, label: "Nút nguồn", bob: st.k < 0,
    tap() {
      ctx.squash(nut, 0.3, 300);
      if (st.k >= 1) return ctx.say("daday");
      if (st.k >= 0) { ctx.say("dangdoi"); return ctx.bit.mood("rub", 2500); }
      st.k = 0;
      ctx.touch.get("nguon").bob = false;
      pc.userData.power(true);
      ctx.sfx.power();
      ctx.say("cho");
      run();
    },
  });
  if (st.k >= 1) ready();
  else if (st.k >= 0) { pc.userData.power(true); run(); }
  ctx.touch.hint(() => st.k < 0 && ["nguon"]);
}
