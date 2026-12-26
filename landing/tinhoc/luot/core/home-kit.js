/* Căn phòng thông minh (b02): sân khấu 3D đóng khung đúng vào ô #world giữa chữ dẫn và nút chọn, đèn ngày/đêm,
   và "nhãn chạm" (nút HTML bám theo vật 3D, có chữ + dấu nên không chỉ dựa vào màu). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { nightMaterial } from "./mat.js";
import { tickTweens, setReduce } from "./kit-nha-may.js";
import { el, $ } from "./ui.js";
import { sfx } from "./sound.js";

export const dark = () => matchMedia("(prefers-color-scheme: dark)").matches;
/* chất liệu có đèn ban ngày (tối: đèn ấm trong nhà) */
export function dayMaterial(k = 1) {
  const m = nightMaterial(), d = dark();
  m.uniforms.uAmb.value.setRGB(...(d ? [0.62, 0.66, 0.84] : [0.77, 0.77, 0.79])).multiplyScalar(k);
  m.uniforms.uSun.value.setRGB(...(d ? [0.38, 0.35, 0.36] : [0.46, 0.42, 0.31])).multiplyScalar(k);
  return m;
}

export function createHome(stage) {
  setReduce(stage.reduce);
  const hots = el("div", { id: "hots" });
  document.body.append(hots);
  const groups = new Map(), ticks = [];
  let cur = null, pins = [], box = null, view = null;
  const world = $("#world");
  const rect = () => {
    const r = world.getBoundingClientRect();
    return r.width > 20 && r.height > 40 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null;
  };
  function frame(snap) {
    const r = rect();
    if (!box || !r || document.body.classList.contains("so-on")) return;
    /* cho mép sàn, mép tường lấn nhẹ ra ngoài để vật chính to hơn */
    const bleed = r.w < 600 ? view.bleed ?? 0.07 : 0;
    stage.focus({ x: r.x - r.w * bleed, y: r.y, w: r.w * (1 + 2 * bleed), h: r.h });
    /* máy thấp thì nhìn ngang hơn để cảnh khỏi dẹt; máy cao thì nhìn từ trên xuống cho đầy chiều dọc */
    const tall = Math.max(0, Math.min(1, (r.h / r.w - 1.05) / 0.5));
    const pitch = r.h / r.w < 0.95 ? view.pitch * 0.6 : view.pitch + tall * (view.lift ?? 0.24);
    stage.frame(box, snap, 0, 1, { yaw: view.yaw, pitch, lift: 0 });
  }
  new ResizeObserver(() => frame(true)).observe(world);
  addEventListener("resize", () => setTimeout(() => frame(true), 30));
  stage.onTick((dt, t) => {
    tickTweens(dt);
    if (document.body.classList.contains("so-on")) return;
    ticks.forEach((f) => f(dt, t));
    place();
  });
  /* đặt nhãn theo vật, rồi đẩy các nhãn đè nhau ra xa; không cho ra khỏi ô #world */
  function place() {
    const r = rect();
    if (!r || !pins.length) return;
    const boxes = pins.map((p) => {
      const at = typeof p.at === "function" ? p.at() : p.at, [x, y] = stage.project(...at);
      const w = p.el.offsetWidth, h = p.el.offsetHeight;
      return { p, w, h, x: x - w / 2, y: y - h / 2 };
    });
    const clamp = (b) => {
      b.x = Math.max(r.x - 6, Math.min(r.x + r.w + 6 - b.w, b.x));
      b.y = Math.max(r.y, Math.min(r.y + r.h - b.h, b.y));
    };
    boxes.forEach(clamp);
    for (let n = 0; n < 8; n++) {
      let hit = false;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 4, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 4;
        if (ox <= 0 || oy <= 0) continue;
        hit = true;
        /* đẩy ngang mãi không ra (đã chạm mép) thì đẩy dọc */
        if (oy < ox * 1.4 || n > 3) { const s = (a.y <= b.y ? 1 : -1) * oy / 2; a.y -= s; b.y += s; }
        else { const s = (a.x <= b.x ? 1 : -1) * ox / 2; a.x -= s; b.x += s; }
        clamp(a); clamp(b);
      }
      if (!hit) break;
    }
    for (const b of boxes) b.p.el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;
  }
  const api = {
    stage,
    /* một "bối cảnh" 3D dựng một lần: add(tên, build(group) -> đối tượng điều khiển) */
    add(name, build) {
      const group = new THREE.Group();
      group.visible = false;
      stage.scene.add(group);
      const g = { group, api: build(group, (f) => ticks.push((dt, t) => group.visible && f(dt, t))) };
      groups.set(name, g);
      return g.api;
    },
    show(name, b, v = { yaw: 0.12, pitch: 0.36 }) {
      const g = groups.get(name), fresh = cur !== name;
      groups.forEach((x) => (x.group.visible = x === g));
      cur = name;
      box = b;
      view = v;
      requestAnimationFrame(() => frame(fresh && !box));
    },
    /* list: [{ k, at, text, aria?, state?: "on"|"off"|"", tap? }] ; gọi lại mỗi lần vẽ, giữ nút cũ để khỏi mất tiêu điểm */
    pins(list) {
      const keys = new Set(list.map((p) => p.k));
      pins.filter((p) => !keys.has(p.k)).forEach((p) => p.el.remove());
      pins = list.map((p) => {
        let node = pins.find((x) => x.k === p.k)?.el;
        if (!node) {
          node = el(p.tap ? "button" : "span", { class: "pin", "data-k": p.k });
          if (p.tap) { node.type = "button"; node.addEventListener("click", () => { sfx.tick(); node.fn?.(); }); }
          hots.append(node);
        }
        node.fn = p.tap;
        node.className = "pin " + (p.state || "");
        node.textContent = p.text;
        if (p.aria) node.setAttribute("aria-label", p.aria);
        return { k: p.k, at: p.at, el: node };
      });
      place();
    },
    frame,
  };
  return api;
}
