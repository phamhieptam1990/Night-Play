/* Cảnh 4: máy phân loại quả, bé đặt luật màu -> hướng. Cảnh 5: bé đặt luật "nếu... thì..." cho robot. */
import { shape, group, at } from "../core/world.js";
import { key3d, arrowArt, playArt, textArt } from "../core/nut3d.js";
import { LEAN } from "../core/vong.js";
import { makeRobot } from "../core/robot.js";
import { umbrella, cloud } from "../core/do-neu.js";
import { stand } from "../b11/vuon.js";
import { noi, the, front, G } from "./noi.js";
import { rainArt, moonArt, bellArt, jumpArt, spinArt, umbrellaArt } from "./hinh.js";
import { apple, banana, basket, sorter, bell, moon } from "./do.js";

const FRUIT = ["do", "vang", "vang", "do"];
const MAKE = { do: apple, vang: banana };
const art = (kind) => (g, W, H) => {
  const s = Math.min(W, H), x = W / 2, y = H / 2;
  g.lineCap = "round";
  if (kind === "do") {
    g.fillStyle = "#ff4d5e"; g.beginPath(); g.arc(x, y + s * 0.04, s * 0.27, 0, 7); g.fill();
    g.strokeStyle = "#7a4a2a"; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(x, y - s * 0.2); g.lineTo(x + s * 0.03, y - s * 0.34); g.stroke();
    g.fillStyle = "#3ec46d"; g.beginPath(); g.ellipse(x + s * 0.16, y - s * 0.28, s * 0.13, s * 0.065, -0.4, 0, 7); g.fill();
  } else {
    g.strokeStyle = "#f5b800"; g.lineWidth = s * 0.19; g.beginPath(); g.arc(x, y - s * 0.19, s * 0.34, 0.5, Math.PI - 0.5); g.stroke();
    g.strokeStyle = "#7a4a2a"; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(x + s * 0.3, y - s * 0.03); g.lineTo(x + s * 0.36, y - s * 0.12); g.stroke();
  }
};

export function s4(ctx) {
  const tall = ctx.portrait;
  front(ctx, tall ? [-1.9, G, -0.6, 1.9, 4.15, 0.6] : [-3.1, G + 0.1, -0.5, 3.1, 2.95, 0.6]);
  const st = ctx.mem("s4", () => ({ do: null, vang: null, runs: 0 }));
  const my = tall ? 2.6 : 1.3, bx = tall ? 1.35 : 1.5, by = tall ? 1.55 : 0.2;
  const m = sorter(ctx, my, bx, by);
  for (const s of [-1, 1]) ctx.add(basket(by - G), s * bx, by, 0);
  const line = FRUIT.map((k, i) => ctx.add(MAKE[k](), (i - 1.5) * 0.5 + (tall ? 0 : 0), my + (tall ? 0.95 : 0.9), -0.1));
  const rule = { do: {}, vang: {} };
  let busy = false;
  const dirArt = (d) => (d ? arrowArt(d) : textArt("?", 0.75));
  ["do", "vang"].forEach((k, n) => {
    const x = (n ? 1 : -1) * (tall ? 1.15 : 2.7), y = tall ? 0.72 : 1.6;
    rule[k].card = the(ctx, art(k), x, y, 0.3, 0.68, k === "do" ? "#ff7a85" : "#ffc53d");
    const dirY = y - (tall ? 0.95 : 1.15);
    const key = ctx.add(key3d(0.86, 0.82, "#4cb2fa", dirArt(st[k]), LEAN), x, dirY, 0.35);
    rule[k].link = noi(ctx, [x, y - 0.33, 0.45], [x, dirY + 0.42, 0.45], 2, 0);
    ctx.touch.add({ key: "huong-" + k, obj: key, r: 0.45, box: [0.86, 0.8], label: k === "do" ? "Quả đỏ đi bên nào" : "Quả vàng đi bên nào", bob: false, tap() {
      ctx.squash(key, 0.2);
      if (busy) return;
      st[k] = st[k] === "trai" ? "phai" : "trai";
      ctx.sfx.clack(true);
      key.userData.paint(arrowArt(st[k]));
      ctx.say(k + "-" + st[k]);
    } });
  });
  const play = ctx.add(key3d(0.98, 0.9, "#27b35a", playArt, LEAN), 0, tall ? -0.23 : -0.15, 0.6);
  /* quả nằm trong giỏ không chồng lên nhau: hai quả trước, hai quả gác lên trên */
  const NAM = [[-0.23, 0.36, 0.14], [0.23, 0.36, 0.14], [-0.17, 0.64, -0.08], [0.2, 0.66, -0.08]];
  const inBasket = (i, side) => {
    const [dx, dy, dz] = NAM[FRUIT.slice(0, i).filter((k) => st[k] === st[FRUIT[i]]).length];
    return [side * bx + dx, by + dy, dz];
  };
  ctx.touch.add({ key: "chay", obj: play, r: 0.5, box: [0.98, 0.84], label: "Chạy máy", bob: false, async tap() {
    ctx.squash(play, 0.2);
    if (busy) return;
    if (!st.do || !st.vang) return ctx.say("chonhuong");
    busy = true;
    ctx.sfx.power();
    const home = line.map((f, i) => [(i - 1.5) * 0.5, my + (tall ? 0.95 : 0.9), -0.1]);
    line.forEach((f, i) => f.position.set(...home[i]));
    ctx.say("maychay");
    st.runs++;
    for (let i = 0; i < line.length; i++) {
      const k = FRUIT[i], side = st[k] === "trai" ? -1 : 1, f = line[i];
      await ctx.fly(f, [0, my + 0.12, 0.4], 380, 0.15);
      if (!ctx.alive()) return;
      ctx.squash(rule[k].card, 0.3);
      await rule[k].link.run();
      m.point(side);
      await ctx.sleep(200);
      ctx.sfx.fizz();
      await ctx.fly(f, inBasket(i, side), 520, 0.35);
      if (!ctx.alive()) return;
      rule[k].link.set(false);
    }
    await ctx.voiceDone();
    ctx.say("dungluat");
    ctx.bit.mood("happy", 1500);
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    busy = false;
    if (st.runs >= 2) return ctx.done();
    ctx.say("doiluat");
  } });
  ["do", "vang"].forEach((k) => rule[k].link.set(false));
  if (st.runs >= 2) ctx.done();
  ctx.say(st.runs ? "doiluat" : "s4");
  ctx.touch.hint(() => !busy && st.runs < 2 && [!st.do ? "huong-do" : !st.vang ? "huong-vang" : "chay"]);
}

const IF = ["mua", "chuong", "toi"], THEN = ["nhay", "xoay", "o"];
const IF_ART = { mua: rainArt, chuong: bellArt, toi: moonArt }, THEN_ART = { nhay: jumpArt, xoay: spinArt, o: umbrellaArt };
const IF_NAME = { mua: "Đám mây mưa", chuong: "Cái chuông", toi: "Ông trăng" };

export function s5(ctx) {
  const tall = ctx.portrait;
  front(ctx, tall ? [-1.9, G, -0.6, 1.9, 4.2, 0.6] : [-3.2, G + 0.1, -0.5, 3.2, 2.85, 0.6]);
  const st = ctx.mem("s5", () => ({ neu: null, thi: null, ok: [] }));
  const floor = tall ? 1.25 : 0.35, rx = tall ? 0 : -0.5;
  ctx.add(stand(1.5, floor, G), rx, 0, -0.2);
  const robot = makeRobot(ctx, [rx, floor, 0], 0.95);
  const um = ctx.add(umbrella("#4cb2fa", "#ffffff"), rx + 0.45, floor + 0.15, 0.1);
  um.scale.setScalar(0.55);
  um.rotation.z = 0.35;
  um.visible = false;
  const slot = (kind, x, y, list, ART, label, color) => {
    const key = ctx.add(key3d(0.94, 0.92, color, st[kind] ? ART[st[kind]] : textArt("?", 0.75), LEAN), x, y, 0.35);
    ctx.touch.add({ key: kind, obj: key, r: 0.5, box: [0.94, 0.9], label, bob: false, tap() {
      ctx.squash(key, 0.2);
      if (busy) return;
      st[kind] = list[(list.indexOf(st[kind]) + 1) % list.length];
      ctx.sfx.clack(true);
      key.userData.paint(ART[st[kind]]);
      ctx.say(kind + "-" + st[kind]);
    } });
    return key;
  };
  let busy = false;
  const a = tall ? [-0.95, 0.05] : [1.2, 0.9], b = tall ? [0.95, 0.05] : [2.75, 0.9];
  const left = slot("neu", ...a, IF, IF_ART, "Nếu có điều gì", "#9b7bff");
  slot("thi", ...b, THEN, THEN_ART, "Thì robot làm gì", "#ff9f43");
  const link = noi(ctx, [a[0] + 0.5, a[1], 0.45], [b[0] - 0.5, b[1], 0.45], 3, 0);
  link.set(false);
  /* ba điều có thể xảy ra trên trời */
  const make = { mua: () => group(cloud(), at(shape((s) => { for (const x of [-0.4, 0, 0.4]) s.ball(x, 0, 0, 0.07, "#2f8fe0", { ky: 1.8, glow: 0.4 }); }), 0, -0.55, 0)), chuong: bell, toi: moon };
  const spot = (i) => (tall ? [(i - 1) * 1.3, i === 1 ? 3.7 : 3.35, -0.2] : [-2.5, 2.3 - i * 1.05, -0.2]);
  IF.forEach((k, i) => {
    const o = ctx.add(make[k](), ...spot(i));
    o.scale.setScalar(k === "mua" ? 0.6 : 0.82);
    ctx.touch.add({ key: "co-" + k, obj: o, r: 0.5, box: [0.95, 0.85], label: IF_NAME[k] + " xảy ra", tap: () => happen(k, o) });
  });
  const done = () => st.ok.length >= 3 && new Set(st.ok).size >= 2;
  async function happen(k, o) {
    if (busy) return;
    if (!st.neu || !st.thi) { ctx.sfx.tick(); return ctx.say("datluat"); }
    busy = true;
    ctx.sfx[k === "chuong" ? "win" : "swoosh"]();
    ctx.tween(700, (t, raw) => (o.rotation.z = Math.sin(raw * Math.PI * 6) * (1 - raw) * 0.4));
    if (k === "toi") ctx.dim(0.3);
    if (k !== st.neu) {
      ctx.say("chuadung");
      ctx.bit.mood("wow", 1200);
      await robot.shake(700);
    } else {
      ctx.squash(left, 0.25);
      await link.run();
      if (!ctx.alive()) return;
      /* ghi trước hoạt hình: xoay máy giữa chừng vẫn được tính */
      st.ok.push(st.neu + "+" + st.thi);
      ctx.say("dungroi");
      if (st.thi === "nhay") { await robot.jump(450); await robot.jump(450); }
      else if (st.thi === "xoay") await robot.spin(900);
      else { um.visible = true; ctx.sfx.fizz(); await ctx.tween(500, (t) => um.userData.open(t)); robot.cheer(); }
    }
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    um.visible = false;
    ctx.dim(0);
    link.set(false);
    busy = false;
    if (done()) return ctx.done();
    if (k === st.neu && st.ok.length >= 2 && new Set(st.ok).size < 2) ctx.say("doi5");
  }
  if (done()) ctx.done();
  ctx.say("s5");
  ctx.touch.hint(() => !busy && !done() && [!st.neu ? "neu" : !st.thi ? "thi" : st.ok.length >= 2 && new Set(st.ok).size < 2 ? "thi" : "co-" + st.neu]);
}
