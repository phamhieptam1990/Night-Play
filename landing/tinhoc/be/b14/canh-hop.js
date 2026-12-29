/* Cảnh 1: bảy món đồ chơi, hộp xanh mở (kể được) và hộp tím có khóa (bí mật). Bỏ nhầm thì hộp cho thấy vì sao rồi món đồ tự về chỗ. */
import { shape, group } from "../core/world.js";
import { palette, ball } from "../core/models-things.js";
import { phone, CASE } from "../core/models-pc.js";
import { chest, cat, miniHouse, miniSchool, keyModel } from "../core/an-toan.js";
import { phoneNo, talk } from "../core/hinh-an-toan.js";

const phoneItem = () => {
  const p = phone(CASE.green);
  p.userData.show((g, W, H) => { g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); phoneNo(g, W / 2, H * 0.46, W * 1.05); });
  return p;
};
/* [khoá, bí mật?, dựng, cỡ, nâng] */
const ITEMS = [
  ["mau", false, palette, 0.66, 0], ["nha", true, miniHouse, 0.68, 0], ["thu", false, cat, 0.62, 0], ["sdt", true, phoneItem, 0.56, 0],
  ["mk", true, () => keyModel(), 0.82, 0.33], ["choi", false, ball, 0.7, 0], ["truong", true, miniSchool, 0.6, 0],
];
const TEN = { mau: "Màu em thích", thu: "Con vật em thích", choi: "Trò chơi em thích", nha: "Địa chỉ nhà", sdt: "Số điện thoại bố mẹ", mk: "Mật khẩu",
  truong: "Tên trường" };

export function s1(ctx) {
  const tall = ctx.portrait, low = tall && ctx.world.layout().H < 700;
  const top = low ? 2.2 : 3.1, mid = low ? 1.1 : 1.65, big = tall ? 1.18 : 1.05;
  ctx.frame(tall ? [-1.75, -0.75, -0.6, 1.75, top + 0.85, 0.9] : [-3.2, -0.75, -0.6, 3.2, 2.35, 0.9], { yaw: 0, pitch: 0.22, lift: 0 }, true);
  const st = ctx.mem("s1", () => ({ in: [] }));
  /* dọc: hai tầng kệ; ngang: một kệ dài */
  const spot = (i) => (!tall ? [(i - 3) * 0.86, 0.95, 0] : i < 4 ? [(i - 1.5) * 0.85, top, 0] : [(i - 5) * 1.0, mid, 0]);
  const shelf = (y, w) => ctx.add(shape((b) => b.box(0, -0.06, -0.05, w, 0.11, 0.55, "#c88a52", { r: 0.04 })), 0, y, 0);
  const shelves = tall ? [shelf(top, 3.5), shelf(mid, 3.0)] : [shelf(0.95, 6.1)];
  const bx = tall ? 0.88 : 1.55, by = -0.75;
  const ke = ctx.add(chest("#4cb2fa", { emblem: talk, lidless: true }), -bx, by, 0.35);
  const kin = ctx.add(chest("#8a6cf0", { locked: true }), bx, by, 0.35);
  const boxes = { ke, kin };
  /* món kể được nhú lên khỏi hộp xanh: [lệch ngang, độ cao] */
  const PEEK = { mau: [-0.32, 0.5], thu: [0.03, 0.55], choi: [0.34, 0.48] };
  const peek = (o, key) => {
    o.visible = true;
    o.scale.setScalar(0.76);
    o.rotation.z = -PEEK[key][0] * 0.5;
    o.position.set(-bx + PEEK[key][0], by + PEEK[key][1] - (key === "mau" ? 0.1 : 0), 0.35);
  };
  /* hết đồ thì cất kệ trống */
  const tidy = () => shelves.forEach((s) => (s.visible = false));
  for (const k of ["ke", "kin"]) {
    ctx.touch.add({ key: k, obj: boxes[k], r: 0.6, off: [0, 0.35, 0], label: k === "ke" ? "Hộp kể được" : "Hộp bí mật có khóa",
      target: true, bob: false,
      tap: () => { ctx.squash(boxes[k], 0.15); ctx.say(k === "ke" ? "keduoc" : "giukin"); } });
  }
  let busy = false;
  const left = () => ITEMS.filter(([k]) => !st.in.includes(k));
  ITEMS.forEach(([key, secret, make, size, lift], i) => {
    const inside = st.in.includes(key);
    if (inside && secret) return;
    const p = spot(i), inner = make();
    inner.scale.multiplyScalar(size * big);
    inner.position.y = lift * big;
    const o = ctx.add(group(inner), ...p);
    if (inside) return peek(o, key);
    ctx.touch.add({ key, obj: o, r: 0.4, off: [0, 0.38, 0], label: TEN[key], pick: () => ctx.say("ten-" + key), async drop(to) {
      if (busy || (to !== "ke" && to !== "kin")) return false;
      busy = true;
      const box = boxes[to], mouth = [box.position.x, by + 0.55, 0.35];
      const right = secret === (to === "kin");
      if (right) {
        st.in.push(key);
        ctx.touch.off(key);
        if (secret) { kin.userData.lock(false); await ctx.tween(220, (k) => kin.userData.open(k)); }
        await ctx.fly(o, mouth, 420, 0.6);
        ctx.sfx.clack(true);
        await ctx.tween(250, (k) => o.scale.setScalar(1 - (secret ? 0.95 : 0.24) * k));
        if (secret) o.visible = false;
        else peek(o, key);
        if (secret) { await ctx.tween(220, (k) => kin.userData.open(1 - k)); kin.userData.lock(true); }
        ctx.squash(box, 0.2);
        ctx.bit.mood("happy", 1200);
        ctx.say(secret ? "giukin" : "keduoc");
        busy = false;
        if (st.in.length < ITEMS.length) return true;
        tidy();
        await ctx.voiceDone();
        ctx.done();
        return true;
      }
      ctx.bit.mood("wow", 1400);
      if (secret) {
        /* hộp mở toang: món đồ bay lên theo gió rồi quay về */
        await ctx.fly(o, mouth, 380, 0.4);
        ctx.sfx.swoosh();
        ctx.say("bay");
        await ctx.tween(1100, (k) => {
          o.position.set(mouth[0] + Math.sin(k * 9) * 0.35, mouth[1] + k * 1.7, mouth[2]);
          o.rotation.z = Math.sin(k * 12) * 0.7;
        });
        o.rotation.z = 0;
      } else {
        await ctx.fly(o, [mouth[0], by + 0.95, 0.6], 380, 0.4);
        ctx.squash(kin, 0.2);
        ctx.say("khongkhoa");
        await ctx.sleep(700);
      }
      busy = false;
      return false;
    } });
  });
  if (!left().length) { tidy(); ctx.done(); }
  ctx.say("s1");
  ctx.touch.hint(() => { const n = !busy && left()[0]; return n ? [n[0], n[1] ? "kin" : "ke"] : null; });
}
