/* Cảnh 5: tiệc cuối. Chạm từng kệ để bật đèn, các món đồ của 15 bài trước sáng lên; rồi mở giấy khen và in. */
import { $, el } from "../../luot/core/ui.js";
import { sfx } from "../../luot/core/sound.js";
import { THREE, shape, group } from "../core/world.js";
import { key3d } from "../core/nut3d.js";
import { ITEMS } from "../core/items.js";
import { button } from "../core/chrome.js";
import { pop } from "../core/an-toan.js";
import { star } from "../core/draw2d.js";
import { certificate } from "./giay.js";

const IN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>';
const certArt = (g, W, H) => {
  g.fillStyle = "#e5a400"; g.fillRect(W * 0.08, H * 0.14, W * 0.84, H * 0.72);
  g.fillStyle = "#fffdf4"; g.fillRect(W * 0.13, H * 0.2, W * 0.74, H * 0.6);
  star(g, W / 2, H * 0.38, H * 0.14);
  g.fillStyle = "#17305c"; for (const [y, w] of [[0.58, 0.46], [0.69, 0.32]]) g.fillRect(W * (0.5 - w / 2), H * y, W * w, H * 0.035);
};
/* thu món đồ vào khung w x h, đáy chạm kệ */
function fit(n, w, h) {
  const o = ITEMS[n](), b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const k = Math.min(w / s.x, h / s.y);
  o.scale.multiplyScalar(k);
  o.position.x += -c.x * k;
  o.position.y += -b.min.y * k;
  o.position.z += -c.z * k;
  return group(o);
}
function openCert(ctx) {
  if ($(".scrim")) return;
  const close = () => scrim.remove();
  const x = button("close", "Đóng", "close", close);
  const print = button("in", "In giấy khen", "close", () => window.print());
  print.innerHTML = IN;
  print.classList.add("in");
  const box = el("div", { class: "giay-sheet sheet", role: "dialog", "aria-modal": "true", "aria-label": "Giấy khen" }, [certificate(), el("div", { class: "giay-nut" }, [print, x])]);
  const scrim = el("div", { class: "scrim giay" }, [box]);
  document.body.append(scrim);
  print.focus();
  ctx.listen("keydown", (e) => e.key === "Escape" && close());
  ctx.say("giaykhen");
}

export function s5(ctx) {
  const tall = ctx.portrait;
  /* dọc: khoảng cách kệ theo chiều cao còn lại (máy thấp thì sít lại cho món đồ to nhất) */
  const R = ctx.world.layout().rect, pitch = Math.max(0.88, Math.min(1.2, (R.h / R.w) * 3.9 - 2.3));
  const gap = tall ? 0.74 : 1.15, Y = tall ? [0.12 + pitch * 2, 0.12 + pitch, 0.12] : [2.2, 1.2, 0.2], width = gap * 4 + 0.75;
  ctx.frame(tall ? [-1.88, -0.75, -0.5, 1.88, Y[0] + 0.76, 0.8] : [-3.1, -0.75, -0.5, 3.1, 3.15, 0.8], { yaw: 0, pitch: 0.2, lift: 0 }, true, { trong: true });
  const st = ctx.mem("s5", () => ({ lit: [], seen: 0 }));
  const lamps = [], rows = [];
  Y.forEach((y, r) => {
    ctx.add(shape((b) => b.box(0, -0.06, -0.05, width, 0.1, 0.6, "#c88a52", { r: 0.04 })), 0, y, 0);
    const list = [0, 1, 2, 3, 4].map((i) => ctx.add(fit(r * 5 + i + 1, tall ? 0.7 : 0.66, 0.72), (i - 2) * gap, y, 0));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: "#8a93b5" }));
    ctx.add(lamp, 0, y - 0.09, 0.27);
    lamps.push(lamp);
    const row = ctx.add(group(), 0, y, 0);
    rows.push(list);
    ctx.touch.add({ key: "ke" + r, obj: row, r: width / 2, off: [0, 0.34, 0], box: [width, 0.8], label: "Kệ đồ " + (r + 1), bob: false, tap: () => light(r) });
  });
  let jumping = [], cert = null, t0 = 0;
  const glow = () => {
    lamps.forEach((l, r) => l.material.color.set(st.lit.includes(r) ? "#ffd23f" : "#8a93b5"));
    ctx.dim(st.lit.length >= 3 ? 0 : 0.42 - st.lit.length * 0.09);
  };
  ctx.tick((dt, t) => {
    t0 = t;
    if (ctx.world.reduce) return;
    rows.forEach((list, r) => list.forEach((o, i) => {
      const on = st.lit.includes(r);
      o.position.y = Y[r] + (on ? Math.max(0, Math.sin(t * 3 + i * 1.3)) * 0.07 : 0);
    }));
  });
  function addCert() {
    cert = ctx.add(key3d(1.2, 0.76, "#ffc53d", certArt, 0.2), 0, -0.33, 0.6);
    ctx.touch.add({ key: "giay", obj: cert, r: 0.6, box: [1.2, 0.76], label: "Giấy khen", bob: false, tap() {
      st.seen++;
      openCert(ctx);
      ctx.done();
    } });
    pop(ctx, cert);
  }
  async function light(r) {
    ctx.sfx.clack(true);
    rows[r].forEach((o) => ctx.squash(o, 0.3));
    ctx.burst();
    if (st.lit.includes(r)) return;
    st.lit.push(r);
    glow();
    ctx.bit.cheer();
    if (st.lit.length < 3) return ctx.say("sangden");
    sfx.win();
    ctx.say("cagiay");
    addCert();
  }
  glow();
  if (st.lit.length >= 3) addCert();
  if (st.seen) ctx.done();
  ctx.say(st.lit.length >= 3 ? "cagiay" : "s5");
  ctx.touch.hint(() => {
    if (st.seen) return null;
    const r = [0, 1, 2].find((k) => !st.lit.includes(k));
    return [r === undefined ? "giay" : "ke" + r];
  });
}
