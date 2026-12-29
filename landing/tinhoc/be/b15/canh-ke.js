/* Cảnh 2: hình làm em sợ (chỉ là vòng xoáy mờ): úp máy rồi kể với người lớn.
   Cảnh 3: thư rủ giữ bí mật: đưa người lớn ngay, giấu thì lòng nặng rồi lấy ra. */
import { group } from "../core/world.js";
import { tablet, phone, laptop, CASE } from "../core/models-pc.js";
import { adult, chest, envelope, stool, riser, pop, NAMES } from "../core/an-toan.js";
import { swirl } from "../core/hinh-an-toan.js";

const G = -0.75;
const VIEW = { yaw: 0, pitch: 0.34, lift: 0 };
/* úp máy: ngả mặt xuống và xoay cạnh dài nằm ngang; h = chiều cao máy khi dựng, s = cỡ */
export function faceDown(model, h, s, k) {
  model.rotation.set((Math.PI / 2) * k, 0, (Math.PI / 2) * k);
  model.position.set(((h * s) / 2) * k, 0.09 * k, 0);
  model.userData.upright(k < 0.3);
}

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.7, 1.75, 2.8, 1.6] : [-3.1, G, -0.7, 3.1, 2.35, 1.6], VIEW, true);
  const st = ctx.mem("s2", () => ({ n: 0, down: false }));
  const tx = 0, ty = tall ? 1.0 : 0;
  ctx.add(stool(0.95, ty, undefined, 1.3), tx, 0, 0);
  const PEOPLE = tall ? [["me", -1.05], ["bo", 1.05]] : [["me", -2.1], ["bo", 2.1]];
  const men = PEOPLE.map(([k, x]) => {
    const m = ctx.add(adult(k, 0.76), x, G, tall ? 0.55 : 0.2);
    return { k, m };
  });
  let dev = null, busy = false;
  /* ba máy: tablet, điện thoại, laptop; "úp" = lật mặt xuống (laptop thì gập lại) */
  const build = () => {
    dev?.removeFromParent();
    const n = Math.min(st.n, 2);
    const model = [() => tablet(CASE.yellow), () => phone(CASE.red), () => laptop(CASE.purple)][n]();
    model.scale.setScalar([1.15, 1.2, 1.05][n]);
    model.userData.show(swirl);
    dev = ctx.add(group(model), tx, ty, 0.05);
    dev.userData = { model, n, flip(k) {
      /* laptop: gập nắp xuống, bản lề nhấc lên để nắp nằm trên bàn phím */
      if (n === 2) {
        const lid = model.userData.screen.parent;
        lid.rotation.x = -0.14 + (Math.PI / 2 + 0.14) * k;
        lid.position.y = 0.1 + 0.11 * k;
        return;
      }
      faceDown(model, [1.44, 1.26][n], [1.15, 1.2][n], k);
    } };
    dev.userData.flip(st.down ? 1 : 0);
    ctx.touch.off("may");
    ctx.touch.add({ key: "may", obj: dev, r: 0.7, off: [0, st.down ? 0.2 : 0.7, 0], label: "Máy có hình lạ", bob: false, tap: turn });
  };
  async function turn() {
    if (busy || st.down || st.n >= 3) return;
    busy = true;
    st.down = true;
    ctx.sfx.clack(true);
    await ctx.tween(450, (k) => dev.userData.flip(k));
    ctx.say("kenguoi");
    ctx.bit.mood("happy", 1200);
    busy = false;
  }
  men.forEach(({ k, m }) => ctx.touch.add({ key: k, obj: m, r: 0.55, off: [0, 0.75, 0], box: [0.95, 1.4], label: NAMES[k], bob: false, async tap() {
    ctx.squash(m, 0.12);
    if (busy || st.n >= 3) return;
    if (!st.down) return ctx.say("s2");
    busy = true;
    m.userData.love();
    ctx.say("khongloi");
    ctx.bit.cheer();
    st.n++;
    st.down = false;
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    if (st.n >= 3) { st.down = true; return ctx.done(); }
    m.userData.love(false);
    build();
    await pop(ctx, dev);
    ctx.say("s2b");
    busy = false;
  } }));
  build();
  if (st.n >= 3) { men[0].m.userData.love(); ctx.done(); }
  ctx.bit.mood(st.down ? "" : "squint", 1800);
  ctx.say(st.down && st.n < 3 ? "kenguoi" : st.n ? "s2b" : "s2");
  ctx.touch.hint(() => !busy && st.n < 3 && [st.down ? "me" : "may"]);
}

const LETTERS = [["may", "me"], ["sao", "bo"], ["hoi", "ba"]];

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.7, 1.75, 2.7, 1.6] : [-3.1, G, -0.7, 3.1, 2.35, 1.6], VIEW, true);
  const st = ctx.mem("s3", () => ({ n: 0 }));
  /* dọc: người đứng trên bục phía sau, hộp giấu dưới sàn phía trước */
  const R = 0.15;
  const eAt = tall ? [0, 2.2, 0.3] : [-1.7, 1.5, 0.3];
  const hide = ctx.add(chest("#8fa5d4"), tall ? 0 : -1.7, G, tall ? 1.15 : 0.7);
  hide.scale.setScalar(tall ? 0.78 : 0.85);
  hide.userData.open(0.45);
  const PEOPLE = tall ? [["me", -1.15, R], ["bo", 0, R], ["ba", 1.15, R]] : [["me", 0.1, G], ["bo", 1.35, G], ["ba", 2.6, G]];
  const men = {};
  if (tall) ctx.add(riser(3.5, R, -0.2), 0, 0, 0);
  for (const [k, x, y] of PEOPLE) {
    const m = ctx.add(adult(k, 0.66), x, y, tall ? -0.15 : 0.1);
    men[k] = m;
    ctx.touch.add({ key: k, obj: m, r: 0.5, off: [0, 0.65, 0], box: [0.95, 1.25], label: NAMES[k], target: true, bob: false, tap: () => ctx.squash(m, 0.12) });
  }
  ctx.touch.add({ key: "hop", obj: hide, r: 0.5, off: [0, 0.3, 0], label: "Hộp giấu đi", target: true, bob: false, tap: () => ctx.squash(hide, 0.12) });
  let mail = null, busy = false;
  const build = () => {
    mail?.removeFromParent();
    ctx.touch.off("thu");
    const [kind] = LETTERS[st.n];
    mail = ctx.add(envelope(kind, 1.0), ...eAt);
    ctx.touch.add({ key: "thu", obj: mail, r: 0.55, label: "Thư lạ", async drop(to) {
      if (busy) return false;
      if (to === "hop") {
        busy = true;
        ctx.tween(400, (k) => mail.scale.setScalar(1 - 0.5 * k));
        await ctx.fly(mail, [hide.position.x, G + 0.3, hide.position.z], 400, 0.4);
        await ctx.tween(300, (k) => hide.userData.open(0.45 * (1 - k)));
        /* hộp nặng trĩu rồi thư bật ra */
        ctx.sfx.fizz();
        ctx.say("nang");
        ctx.bit.mood("sleepy", 2200);
        const y = hide.position.y;
        await ctx.tween(900, (k) => (hide.position.y = y - Math.sin(Math.PI * k) * 0.12));
        await ctx.voiceDone();
        await ctx.tween(300, (k) => hide.userData.open(0.45 * k));
        ctx.tween(500, (k) => mail.scale.setScalar(0.5 + 0.5 * k));
        await ctx.fly(mail, eAt, 500, 0.8);
        busy = false;
        return true;
      }
      const m = men[to];
      if (!m) return false;
      busy = true;
      ctx.touch.off("thu");
      await ctx.fly(mail, [m.position.x, m.position.y + 0.7, 0.7], 400, 0.4);
      ctx.sfx.clack(true);
      m.userData.love();
      ctx.say("kengay");
      ctx.bit.cheer();
      st.n++;
      await ctx.tween(350, (k) => mail.scale.setScalar(1 - 0.95 * k));
      mail.visible = false;
      await ctx.voiceDone();
      await ctx.sleep(500);
      if (!ctx.alive()) return true;
      if (st.n >= 3) { ctx.done(); return true; }
      m.userData.love(false);
      build();
      await pop(ctx, mail);
      ctx.say("s3b");
      busy = false;
      return true;
    } });
  };
  if (st.n >= 3) { men.ba.userData.love(); ctx.done(); } else build();
  ctx.say(st.n ? "s3b" : "s3");
  ctx.touch.hint(() => !busy && st.n < 3 && ["thu", LETTERS[st.n][1]]);
}
