/* Cảnh 5: bày góc học: chạm chỗ lấp lánh để đồ hiện ra, chạm lại để đổi màu. Đủ bốn món thì Bit ngồi vào học. */
import { group } from "../core/world.js";
import { monitor, CASE } from "../core/models-pc.js";
import { table } from "../core/models-things.js";
import { chair, deskLamp, cup, plant, flat } from "../core/models-more.js";
import { smile, star } from "../core/draw2d.js";
import { sceneBit } from "./bit-canh.js";

const COLORS = ["#62b4ff", "#ff7a85", "#5fd08a", "#ffcf4a", "#a98bff"];

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.85, -0.75, -0.8, 1.85, 2.7, 1.5] : [-2.8, -0.75, -0.8, 2.8, 2.2, 1.3], { yaw: 0, pitch: 0.3, lift: 0.2 }, true);
  ctx.add(table(2.5, 1.3, 0.97), 0.35, 0.4, -0.05);
  const man = ctx.add(monitor(), 0.3, 0.4, -0.25);
  man.scale.setScalar(0.85);
  man.userData.show(smile);
  const st = ctx.mem("s5", () => ({ have: {}, sat: false }));
  const ITEM = {
    ghe: { make: (c) => chair(c), at: tall ? [-1.35, -0.75, 0.5] : [-1.7, -0.75, 0.3], s: 1, y: 0.6, label: "Ghế" },
    denban: { make: (c) => { const l = deskLamp(c); l.userData.light(true); return l; }, at: [-0.55, 0.4, 0.1], s: 0.85, y: 0.6, label: "Đèn bàn" },
    coc: { make: (c) => cup(c), at: [1.25, 0.4, 0.3], s: 0.85, y: 0.3, label: "Cốc nước" },
    cay: { make: () => plant(), at: tall ? [1.35, -0.75, 1.05] : [2.15, -0.75, 0.35], s: 1.1, y: 0.55, label: "Chậu cây" },
  };
  const sit = () => {
    ctx.bit.visible = false;
    const bit = sceneBit(ctx, 0.55), seat = ITEM.ghe.at;
    bit.root.position.set(seat[0], seat[1] + 0.5, seat[2]);
    bit.root.rotation.y = 0.55;
    bit.happy = true;
  };
  const show = (key, color) => {
    const d = ITEM[key], o = d.make(COLORS[color]);
    o.scale.setScalar(d.s);
    ctx.add(o, ...d.at);
    ctx.touch.add({
      key, obj: o, r: 0.4, off: [0, d.y, key === "ghe" ? 0.3 : 0], label: d.label, bob: false,
      tap() {
        ctx.sfx.clack(true);
        ctx.say(key);
        ctx.squash(o, 0.25);
        if (key === "cay") return;
        st.have[key] = (st.have[key] + 1) % COLORS.length;
        ctx.touch.off(key);
        o.removeFromParent();
        show(key, st.have[key]);
      },
    });
    return o;
  };
  const spots = {};
  for (const key in ITEM) {
    if (key in st.have) { show(key, st.have[key]); continue; }
    const d = ITEM[key];
    const sp = group(flat(0.62, 0.62, (g, W) => { star(g, W / 2, W / 2, W * 0.48, "#ffffff"); star(g, W / 2, W / 2, W * 0.34, "#ffc53d"); }));
    ctx.add(sp, d.at[0], d.at[1] + d.y, d.at[2] + 0.2);
    spots[key] = sp;
    ctx.touch.add({
      key: "cho-" + key, obj: sp, r: 0.38, label: "Chỗ đặt " + d.label.toLowerCase(),
      async tap() {
        ctx.touch.off("cho-" + key);
        sp.visible = false;
        st.have[key] = Object.keys(st.have).length % COLORS.length;
        const o = show(key, st.have[key]);
        ctx.sfx.power();
        ctx.squash(o, 0.35, 600);
        ctx.say(key);
        ctx.bit.cheer();
        if (Object.keys(st.have).length < 4) return;
        await ctx.voiceDone();
        st.sat = true;
        sit();
        ctx.done();
      },
    });
  }
  if (st.sat) sit();
  ctx.say("s5");
  ctx.touch.hint(() => { const k = Object.keys(ITEM).find((x) => !(x in st.have)); return k && ["cho-" + k]; });
}
