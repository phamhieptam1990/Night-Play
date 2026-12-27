/* Cảnh 3: Bit đang vẽ dở. Tắt ngang thì tranh mất nửa (tua lại được); cất tranh vào hộp rồi mới tắt. */
import { shape, group } from "../core/world.js";
import { monitor, CASE } from "../core/models-pc.js";
import { table } from "../core/models-things.js";
import { roundButton, flat } from "../core/models-more.js";
import { drawing, powerIcon } from "../core/draw2d.js";

function box() {
  const lid = group(shape((b) => b.box(0, 0.05, 0.36, 1.25, 0.1, 0.74, "#ffb13d", { r: 0.04 })));
  lid.position.set(0, 0.55, -0.36);
  const g = group(shape((b) => {
    b.box(0, 0.27, 0, 1.15, 0.54, 0.66, "#a98bff", { r: 0.07 });
    b.box(0, 0.3, 0.34, 0.5, 0.26, 0.03, "#fff6dc", { r: 0.01 });
  }), lid);
  g.userData.lid = lid;
  return g;
}

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.6, -0.5, -1.6, 1.6, 3.6, 4.0] : [-2.6, -0.5, -0.8, 2.6, 2.3, 1.5], { yaw: 0, pitch: tall ? 0.55 : 0.34, lift: tall ? 0.1 : 0.22 }, true);
  ctx.add(table(tall ? 3.4 : 5.2, tall ? 5.8 : 2.4), 0, 0, tall ? 1.3 : 0.1);
  if (tall) ctx.add(shape((b) => b.box(0, 0.35, 0, 2.8, 0.7, 1.2, "#f6cf9a", { r: 0.1 })), 0, 0, -0.9);
  const man = ctx.add(monitor(CASE.blue), tall ? 0 : -0.3, tall ? 0.7 : 0, tall ? -0.95 : -0.35);
  man.scale.setScalar(tall ? 1.7 : 1.45);
  ctx.touch.add({ key: "may", obj: man, r: 0.8, off: [0, 0.7, 0], label: "Màn hình", bob: false, under: true, tap: () => ctx.squash(man, 0.1) });
  const bx = ctx.add(box(), ...(tall ? [-0.8, 0, 3.25] : [-2.0, 0, 0.35]));
  const nutAt = tall ? [0.85, 0.5, 3.35] : [1.75, 0.55, 0.6];
  const nut = ctx.add(roundButton((g, W, H) => powerIcon(g, W, H), "#27b35a", 0.46), ...nutAt);
  /* pha: 0 đang vẽ, 1 đã tua lại (chờ cất), 2 đã cất (chờ tắt), 3 xong */
  const st = ctx.mem("s3", () => ({ pha: 0, part: 0.15 }));
  let busy = false, card = null, shown = 0, acc = 0;
  const show = (part) => man.userData.show((g, W, H) => drawing(g, W, H, part));
  const open = (k) => (bx.userData.lid.rotation.x = -1.5 * k);
  ctx.tick((dt) => {
    acc += dt;
    if (st.pha !== 0 || busy || acc < 0.12) return;
    acc = 0;
    st.part = Math.min(1, st.part + 0.03);
    if (st.part !== shown) { shown = st.part; show(st.part); }
  });

  /* tờ tranh nổi trước màn hình, kéo hoặc chạm-chạm vào hộp */
  const addCard = () => {
    if (card) return;
    const g = group(flat(1.25, 0.8, (c, W, H) => { drawing(c, W, H, st.part); c.strokeStyle = "#ffc53d"; c.lineWidth = W * 0.05; c.strokeRect(0, 0, W, H); }));
    card = ctx.add(g, man.position.x, man.position.y + 0.88 * man.scale.y, man.position.z + 0.55);
    ctx.touch.add({
      key: "tranh", obj: card, r: 0.62, label: "Bức tranh",
      async drop(to) {
        if (to !== "hop" || st.pha === 2) return false;
        st.pha = 2;
        ctx.touch.off("tranh");
        ctx.touch.off("hop");
        await ctx.tween(300, open);
        await ctx.fly(card, [bx.position.x, 0.35, bx.position.z], 450, 0.7);
        ctx.tween(450, (k) => card.scale.setScalar(1 - 0.9 * k));
        await ctx.sleep(450);
        card.visible = false;
        await ctx.tween(300, (k) => open(1 - k));
        ctx.sfx.clack(true);
        ctx.squash(bx, 0.2);
        ctx.bit.cheer();
        ctx.say("cat");
      },
    });
    ctx.touch.add({ key: "hop", obj: bx, r: 0.66, off: [0, 0.35, 0], label: "Hộp cất tranh", target: true, bob: false, tap: () => ctx.squash(bx, 0.15) });
  };

  async function press() {
    if (busy || st.pha === 3) return;
    ctx.squash(nut, 0.3, 300);
    if (st.pha === 0) {
      busy = true;
      ctx.sfx.off();
      man.userData.show(null);
      ctx.bit.mood("wow", 1400);
      await ctx.sleep(900);
      man.userData.show((g, W, H) => { drawing(g, W, H, 1); g.fillStyle = "#c9d2e8"; g.fillRect(W / 2, 0, W / 2, H); });
      ctx.say("mat");
      await ctx.voiceDone();
      await ctx.sleep(400);
      /* tua lại: phần bị mất hiện dần */
      ctx.sfx.swoosh();
      await ctx.tween(1400, (k, raw) => man.userData.show((g, W, H) => {
        drawing(g, W, H, 1);
        g.fillStyle = "#c9d2e8"; g.fillRect(W / 2 + (raw * W) / 2, 0, (W / 2) * (1 - raw), H);
      }), (k) => k);
      if (!ctx.alive()) return;
      st.pha = 1;
      st.part = 1;
      show(1);
      addCard();
      ctx.say("tualai");
      busy = false;
      return;
    }
    if (st.pha === 1) return ctx.say("tualai");
    st.pha = 3;
    ctx.sfx.off();
    man.userData.show(null);
    ctx.bit.mood("sleepy", 2500);
    ctx.say("tatgon");
    await ctx.voiceDone();
    ctx.done();
  }
  ctx.touch.add({ key: "nguon", obj: nut, r: 0.5, label: "Nút nguồn", bob: false, tap: press });
  if (st.pha === 3) man.userData.show(null);
  else show(st.pha ? 1 : st.part);
  if (st.pha === 1) addCard();
  ctx.say("s3");
  ctx.touch.hint(() => (busy ? null : st.pha === 1 ? ["tranh", "hop"] : st.pha === 3 ? null : ["nguon"]));
}
