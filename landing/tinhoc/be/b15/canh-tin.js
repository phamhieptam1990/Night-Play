/* Cảnh 4: những người lớn em tin (bố mẹ, ông bà, cô giáo). Cảnh 5: tập ba bước Dừng, Rời ra, Kể với ba tình huống. */
import { group, panel } from "../core/world.js";
import { tablet, CASE } from "../core/models-pc.js";
import { roundButton } from "../core/models-more.js";
import { heart } from "../core/draw2d.js";
import { adult, card, miniSchool, envelope, doorWith, stool, riser, pop, NAMES } from "../core/an-toan.js";
import { faceDown } from "./canh-ke.js";
import { hand, walkAway, talk, popup, swirl, gameScreen } from "../core/hinh-an-toan.js";

const G = -0.75;

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.7, 1.75, 2.7, 1.2] : [-3.15, G, -0.7, 3.15, 2.4, 1.0], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s4", () => ({ met: [], told: null }));
  /* dọc: ông bà và cô giáo đứng bục sau, bố mẹ đứng trước */
  const R = -0.05;
  const AT = tall
    ? { ong: [-1.15, R, -0.3], ba: [0, R, -0.3], co: [1.15, R, -0.3], bo: [-0.65, G, 0.8], me: [0.65, G, 0.8] }
    : { ong: [-2.6, G], ba: [-1.45, G], me: [-0.3, G], bo: [0.85, G], co: [2.1, G] };
  if (tall) ctx.add(riser(3.5, R, -0.35), 0, 0, 0);
  if (!tall) ctx.add(miniSchool(), 2.85, G, -0.4).scale.setScalar(0.9);
  const men = {};
  let busy = false;
  const ids = Object.keys(AT);
  for (const k of ids) {
    const m = ctx.add(adult(k, 0.66), AT[k][0], AT[k][1], AT[k][2] ?? 0.1);
    men[k] = m;
    if (st.met.includes(k)) m.userData.love();
    ctx.touch.add({ key: k, obj: m, r: 0.5, off: [0, 0.65, 0], box: [0.98, 1.25], label: NAMES[k], target: true, bob: false, async tap() {
      ctx.squash(m, 0.15);
      if (busy) return;
      ctx.say("tin-" + k);
      m.userData.love();
      ctx.bit.mood("happy", 900);
      if (!st.met.includes(k)) st.met.push(k);
      if (st.met.length < ids.length || st.told || heartObj) return;
      busy = true;
      await ctx.voiceDone();
      if (!ctx.alive()) return;
      giveHeart();
      busy = false;
    } });
  }
  let heartObj = null;
  const hAt = tall ? [0, 2.2, 0.4] : [0.3, 1.8, 0.4];
  function giveHeart() {
    heartObj = ctx.add(card(0.8, 0.8, (g, W) => heart(g, W / 2, W * 0.5, W * 0.4)), ...hAt);
    ctx.say("timdau");
    ctx.touch.add({ key: "tim", obj: heartObj, r: 0.45, label: "Trái tim", bob: false, async drop(to) {
      const m = men[to];
      if (!m) return false;
      st.told = to;
      ctx.touch.off("tim");
      await ctx.fly(heartObj, [m.position.x, m.position.y + 1.45, m.position.z + 0.3], 420, 0.5);
      ctx.say("dachon");
      ctx.burst();
      await ctx.voiceDone();
      ctx.done();
      return true;
    } });
    pop(ctx, heartObj);
  }
  if (st.told) {
    const m = men[st.told];
    ctx.add(card(0.8, 0.8, (g, W) => heart(g, W / 2, W * 0.5, W * 0.4)), m.position.x, m.position.y + 1.45, m.position.z + 0.3);
    ctx.done();
  } else if (st.met.length >= ids.length) giveHeart();
  if (!st.told && st.met.length < ids.length) ctx.say("s4");
  ctx.touch.hint(() => {
    if (st.told) return null;
    const next = ids.find((k) => !st.met.includes(k));
    return next ? [next] : heartObj ? ["tim", "me"] : null;
  });
}

/* ba bước: bàn tay, đôi chân rời màn hình, bong bóng có tim; dưới mỗi nút 1, 2, 3 chấm */
const STEPS = [["b-dung", "Dừng", hand, "#ff9f43"], ["b-roi", "Rời ra", walkAway, "#3ec46d"], ["b-ke", "Kể", talk, "#4cb2fa"]];
const CASES = ["popup", "xoay", "thu"];

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.6, 1.75, 3.1, 1.2] : [-3.1, G, -0.6, 3.1, 2.5, 1.2], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s5", () => ({ n: 0, step: 0 }));
  /* dọc: ba nút ở trên, bàn và cửa đứng sàn; ngang: nút dồn sang trái, chừa cửa cho mẹ bước ra */
  const tx = tall ? -0.65 : -1.3, ty = tall ? 0.05 : 0.55;
  ctx.add(stool(0.9, ty, undefined, 1.3), tx, 0, -0.3);
  const tab = ctx.add(group(tablet(CASE.green)), tx, ty, -0.3), model = tab.children[0];
  model.scale.setScalar(1.15);
  const mail = ctx.add(envelope("may", 0.75), tx + 0.1, ty + 1.0, 0.0);
  const dw = doorWith(ctx, "me", tall ? 1.05 : 2.15, G, -0.4, tall ? 0.95 : 1.05);
  let busy = false, blink = 0, acc = 0;
  const flip = (k) => { faceDown(model, 1.44, 1.15, k); mail.visible = k < 0.5 && CASES[st.n % 3] === "thu"; };
  const paused = (g, W, H) => {
    g.fillStyle = "#c9d2e8"; g.fillRect(0, 0, W, H);
    hand(g, W / 2, H / 2, Math.min(W, H) * 0.8);
  };
  const paint = () => {
    const c = CASES[Math.min(st.n, 2)];
    mail.visible = c === "thu" && st.step < 2 && st.n < 3;
    if (st.n >= 3) return model.userData.show(gameScreen);
    model.userData.show(st.step ? paused : c === "popup" ? popup("cun", blink) : c === "xoay" ? swirl : gameScreen);
  };
  ctx.tick((dt) => {
    acc += dt;
    if (acc < 0.5 || st.step || st.n >= 3 || CASES[st.n] !== "popup") return;
    acc = 0;
    blink ^= 1;
    paint();
  });
  const x = (i) => (tall ? (i - 1) * 1.13 : -1.65 + i * 1.12), y = tall ? 2.55 : -0.2, z = tall ? 0.2 : 0.75;
  const stones = STEPS.map(([key, name, art, color], i) => {
    const b = ctx.add(roundButton((g, W, H) => art(g, W / 2, H / 2, Math.min(W, H) * 0.82), color, tall ? 0.46 : 0.45), x(i), y, z);
    const dot = panel(0.6, 0.18, (g, W, H) => {
      for (let k = 0; k <= i; k++) { g.fillStyle = "#17305c"; g.beginPath(); g.arc(W / 2 + (k - i / 2) * H * 1.1, H / 2, H * 0.4, 0, 7); g.fill(); }
    }, { px: 120 });
    dot.position.set(0, -0.56, 0.1);
    b.add(dot);
    ctx.touch.add({ key, obj: b, r: 0.47, label: name, bob: false, tap: () => press(i, b) });
    return b;
  });
  async function press(i, b) {
    ctx.squash(b, 0.2);
    if (busy || st.n >= 3) return;
    if (i !== st.step) return ctx.say(["truoc-dung", "truoc-roi", "truoc-ke"][st.step]);
    busy = true;
    st.step++;
    ctx.sfx.clack(true);
    ctx.say(STEPS[i][0]);
    if (i === 0) paint();
    if (i === 1) {
      await ctx.tween(400, flip);
      ctx.bit.jump();
    }
    if (i < 2) { await ctx.sleep(300); busy = false; return; }
    await dw.come();
    ctx.bit.cheer();
    await ctx.voiceDone();
    ctx.say("khongloi");
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    st.n++;
    st.step = 0;
    if (st.n >= 3) { st.step = 3; flip(1); return ctx.done(); }
    await dw.back();
    await ctx.tween(300, (k) => flip(1 - k));
    paint();
    await pop(ctx, tab);
    ctx.say("s5b");
    busy = false;
  }
  paint();
  if (st.step >= 2) flip(1);
  if (st.n >= 3) { dw.show(); ctx.done(); }
  else if (st.step >= 3) st.step = 2;
  ctx.say(st.n ? "s5b" : "s5");
  ctx.touch.hint(() => !busy && st.n < 3 && [STEPS[Math.min(st.step, 2)][0]]);
}
