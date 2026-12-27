/* Cảnh 1: đẩy chuột, mũi tên đi theo, chạm ba con bướm. Cảnh 2: bấm nút trái để chọn quả táo. Cảnh 3: lăn bánh xe đi tìm. */
import { mouseRig, hit } from "./man.js";
import { butterfly, apple, basket, oval, balloon, cat, bit, star } from "./hinh.js";

export function s1(ctx) {
  const AT = [[0.18, 0.22], [0.82, 0.3], [0.45, 0.16]], C = ["#ff6fa5", "#4cb2fa", "#a98bff"];
  const got = ctx.mem("got", () => new Map());
  const rig = mouseRig(ctx, {
    alive: true,
    aim: () => AT.filter((_, i) => !got.has(i)),
    paint(g, w, h, t) {
      g.fillStyle = "#c9ecff"; g.fillRect(0, 0, w, h);
      oval(g, w * 0.3, h * 1.05, w * 0.55, h * 0.3, "#8fd68a");
      oval(g, w * 0.85, h * 1.08, w * 0.5, h * 0.33, "#6cc56f");
      AT.forEach(([u, v], i) => {
        const done = got.get(i);
        /* bướm đã gặp bay về đậu dưới cỏ */
        const k = done === undefined ? 0 : Math.min(1, (performance.now() - done) / 900);
        const x = u + (0.25 + i * 0.25 - u) * k, y = v + (0.86 - v) * k;
        butterfly(g, x * w, y * h, h * 0.14, C[i], done === undefined || k < 1 ? 0.7 + Math.abs(Math.sin(t * 6 + i)) * 0.3 : 1);
        if (k === 1) star(g, x * w, (y - 0.19) * h, h * 0.05);
      });
    },
    move(u0, v0, u, v) {
      AT.forEach(([x, y], i) => {
        if (got.has(i) || Math.hypot((u - x) * 1.33, v - y) > 0.13) return;
        got.set(i, performance.now());
        ctx.sfx.meow();
        ctx.bit.mood("happy", 900);
        if (got.size === 3) return void ctx.later(900, () => ctx.done());
        ctx.say("buom");
      });
      return [u, v];
    },
  });
  if (got.size === 3) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => got.size < 3 && ["chuot"]);
}

export function s2(ctx) {
  const AT = [[0.22, 0.3], [0.52, 0.18], [0.8, 0.34]];
  const got = ctx.mem("got", () => new Map());
  let told = 0;
  const rig = mouseRig(ctx, {
    alive: true,
    aim: () => AT.filter((_, i) => !got.has(i)),
    paint(g, w, h) {
      g.fillStyle = "#d9f4ff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#a0703f"; g.fillRect(w * 0.47, h * 0.4, w * 0.08, h * 0.45);
      for (const [x, y, r] of [[0.25, 0.3, 0.2], [0.5, 0.22, 0.24], [0.77, 0.32, 0.2], [0.5, 0.42, 0.2]]) oval(g, x * w, y * h, r * w, r * w * 0.82, "#63c56b");
      g.fillStyle = "#8fd68a"; g.fillRect(0, h * 0.84, w, h * 0.16);
      AT.forEach(([u, v], i) => {
        if (got.has(i)) return;
        if (!rig || !hit(rig, u, v, 0.11)) return apple(g, u * w, v * h, h * 0.11);
        /* mũi tên đang ở trên quả táo: viền sáng */
        oval(g, u * w, v * h, h * 0.16, h * 0.16, "#fff6a8");
        apple(g, u * w, v * h, h * 0.12);
      });
      basket(g, w * 0.82, h * 0.8, h * 0.17);
      [...got.values()].forEach((at, n) => {
        const [u, v, t0] = at, k = Math.min(1, (performance.now() - t0) / 600);
        apple(g, (u + (0.76 + n * 0.06 - u) * k) * w, (v + (0.76 - v) * k * k) * h, h * 0.07);
      });
    },
    press() {
      const i = AT.findIndex(([u, v], k) => !got.has(k) && hit(rig, u, v, 0.12));
      if (i < 0) {
        ctx.sfx.tick();
        if (performance.now() - told > 2500) { told = performance.now(); ctx.say("truocdo"); }
        return;
      }
      got.set(i, [...AT[i], performance.now()]);
      ctx.sfx.fizz();
      ctx.bit.mood("happy", 900);
      if (got.size === 3) return void ctx.later(700, () => ctx.done());
      ctx.say("tao");
    },
  });
  rig.dirty();
  if (got.size === 3) ctx.done();
  ctx.say("s2");
  ctx.touch.hint(() => got.size < 3 && ["chuot"]);
}

/* trang dài bốn khung: bóng bay (0), cây (1, chỗ bắt đầu), mèo (2), Bit (3) */
const GOAL = [[3, "thaybit"], [0, "thaybong"], [2, "thaymeo"]];
export function s3(ctx) {
  const st = ctx.mem("s3", () => ({ at: 1, found: 0, dir: 1 }));
  let wait = 0, roll = 0;
  const wheel = (d, from) => {
    if (st.found >= 3) return;
    const a = st.at;
    st.at = Math.max(0, Math.min(3, st.at + Math.max(-0.5, Math.min(0.5, d))));
    if (a === st.at) return;
    roll += (st.at - a) * 6;
    if (from !== "vuot" || Math.floor(a * 5) !== Math.floor(st.at * 5)) ctx.sfx.tick();
    rig.mouse.userData.wheel.rotation.x = roll;
    rig.dirty();
  };
  const rig = mouseRig(ctx, {
    alive: true,
    wheelOnly: true,
    wheel,
    /* chạm chuột: lăn một nấc, tới mép thì đổi chiều */
    tap() {
      if (st.at >= 3) st.dir = -1;
      if (st.at <= 0) st.dir = 1;
      wheel(0.5 * st.dir, "cham");
    },
    paint(g, w, h) {
      const page = (i, sky) => {
        g.save();
        g.translate(0, (i - st.at) * h);
        g.fillStyle = sky; g.fillRect(0, 0, w, h + 1);
        return () => g.restore();
      };
      let end = page(0, "#bfe6ff");
      for (const [x, y] of [[0.2, 0.25], [0.75, 0.6]]) for (const [dx, r] of [[0, 0.09], [0.08, 0.11], [0.16, 0.08]]) oval(g, (x + dx) * w, y * h, r * w, r * w * 0.8, "#fff");
      balloon(g, w * 0.5, h * 0.4, h * 0.2);
      end();
      end = page(1, "#dff6ff");
      g.fillStyle = "#a0703f"; g.fillRect(w * 0.46, h * 0.45, w * 0.08, h * 0.55);
      oval(g, w * 0.5, h * 0.38, w * 0.24, h * 0.3, "#63c56b");
      end();
      end = page(2, "#fff3d0");
      g.fillStyle = "#c88a52"; g.fillRect(w * 0.2, h * 0.76, w * 0.6, h * 0.06);
      cat(g, w * 0.5, h * 0.54, h * 0.2);
      end();
      end = page(3, "#ffe0ec");
      bit(g, w * 0.5, h * 0.5, h * 0.3);
      end();
      /* thanh cuộn: đang ở đâu trên trang */
      g.fillStyle = "rgba(23,48,92,.18)"; g.fillRect(w * 0.945, h * 0.04, w * 0.035, h * 0.92);
      g.fillStyle = "#ffb300"; g.fillRect(w * 0.945, h * (0.04 + (st.at / 3) * 0.69), w * 0.035, h * 0.23);
    },
  });
  ctx.tick((dt) => {
    if (st.found >= 3) return;
    const [goal, key] = GOAL[st.found];
    wait = Math.abs(st.at - goal) < 0.2 ? wait + dt : 0;
    if (wait < 0.45) return;
    wait = 0;
    st.at = goal;
    st.found++;
    rig.dirty();
    ctx.sfx.win();
    ctx.burst();
    ctx.bit.mood("happy", 900);
    ctx.say(key);
    if (st.found === 3) ctx.voiceDone().then(() => ctx.done());
  });
  if (st.found === 3) ctx.done();
  ctx.say(st.found === 0 ? "s3" : GOAL[st.found - 1][1]);
  ctx.touch.hint(() => st.found < 3 && ["chuot"]);
}
