/* Trạm 7: chọn số liệu của em, chỉnh con số, gạt phông, máy nói ra một câu. Gửi bạn đoán. */
import { panel, round, fit, machine, puffs } from "../core/kit-nha-may.js";
import { dome, screen } from "../b04/parts.js";
import { KINDS, show } from "./mine.js";

export function station7(ctx) {
  const { mat, group, snd, say } = ctx;
  const dare = /^d([nbd])-(\d{1,5})$/.exec(ctx.dare || "");
  const secret = dare ? { kind: dare[1], v: +dare[2] } : null;
  const card = panel(4.3, 1.5, null, { px: 180 });
  group.add(card);
  const m = machine(mat, { color: "#2f8a72", ico: "bulb", w: 1.5, h: 1.15, screen: false });
  group.add(m.group);
  const out = screen(4.3, 1.2);
  group.add(out);
  const less = dome(mat, "−", "#6fb4ff", 0.5), more = dome(mat, "+", "#ff6f9c", 0.5);
  group.add(less.group, more.group);
  const spark = puffs(group, "#ffe27a", 30);
  let ki = 0, v = 7, fr = 0, moved = false, solved = false, cardY = 4.0;
  const kind = () => KINDS[ki];
  function paint() {
    const k = kind();
    card.redraw((g, W, H) => {
      round(g, 0, 0, W, H, 50, "#ffe2b0");
      if (secret && !solved) {
        fit(g, secret.v.toLocaleString("vi-VN"), W / 2, H * 0.46, W * 0.9, H * 0.6, "#2a1a14");
        fit(g, "số này nói về cái gì?", W / 2, H * 0.82, W * 0.9, H * 0.18, "#7a3a10");
        return;
      }
      fit(g, k.name, W / 2, H * 0.2, W * 0.9, H * 0.2, "#7a3a10");
      fit(g, show(k, v), W / 2, H * 0.55, W * 0.9, H * 0.42, "#2a1a14");
      fit(g, "phông: " + k.frames[fr].name, W / 2, H * 0.85, W * 0.9, H * 0.17, "#0f5a48");
    });
    if (secret && !solved) out.show(["Bạn đố em", ["đoán loại số liệu", "#8a3f00"]]);
    else {
      /* câu kết luận chia hai dòng cho chữ to */
      const t = k.frames[fr].say(v);
      let at = -1;
      for (let i = 0; i < t.length; i++) if (t[i] === " " && Math.abs(i - t.length / 2) < Math.abs(at - t.length / 2)) at = i;
      out.show([[t.slice(0, at), "#0f5a48"], [t.slice(at + 1), "#0f5a48"]], { big: 0 });
    }
  }
  function speak() {
    paint();
    out.pop();
    say(kind().frames[fr].say(v));
    if (moved && !secret && !solved) { solved = true; spark(0, 2, 0.8); ctx.done(); }
  }
  function step(d, d3) {
    d3.press();
    if (secret && !solved) return say("Đoán trước đã, rồi mới chỉnh.");
    const k = kind();
    const n = Math.max(k.min, Math.min(k.max, v + d * k.step));
    if (n === v) return;
    v = n;
    moved = true;
    ctx.hint(false);
    snd("tap", Math.round(v / k.step));
    speak();
  }
  function pickKind(i) {
    ki = i;
    fr = 0;
    v = kind().start;
    snd("flip");
    buttons();
    paint();
    say(`Số liệu: ${kind().name.toLowerCase()}. Chỉnh bằng − +.`);
  }
  function frameNext() {
    fr = 1 - fr;
    moved = true;
    snd("flip");
    m.shake();
    speak();
  }
  function guess(id) {
    if (id !== secret.kind) { snd("tick"); return say("Chưa phải. Thử loại khác xem."); }
    solved = true;
    ki = KINDS.findIndex((x) => x.id === id);
    v = secret.v;
    fr = 0;
    snd("good");
    spark(0, cardY, 0.8);
    buttons();
    paint();
    say(`Đúng: ${kind().name.toLowerCase()}. Có bối cảnh mới hiểu!`);
    ctx.done();
  }
  function buttons() {
    if (secret && !solved) return ctx.actions(KINDS.map((k) => ({ key: "g" + k.id, text: k.name, fn: () => guess(k.id) })));
    ctx.actions([
      { key: "kind", text: kind().name, label: "Đổi loại số liệu, đang là " + kind().name, fn: () => { moved = true; pickKind((ki + 1) % 3); } },
      { key: "frame", text: "Gạt phông", fn: frameNext },
      ...(secret ? [{ key: "own", text: "Tới lượt tớ", fn: () => { location.hash = ""; } }]
        : [{ key: "photo", text: "Ảnh 9:16", fn: () => ctx.share?.go("photo") }, { key: "dare", text: "Đố bạn", fn: () => ctx.share?.go("dare") }]),
    ]);
  }
  const hots = [
    ctx.hot({ label: "Giảm số", key: "less", at: [-1.6, 0.6, 0.5], w: 1.2, h: 1.1, tap: () => step(-1, less) }),
    ctx.hot({ label: "Tăng số", key: "more", at: [1.6, 0.6, 0.5], w: 1.2, h: 1.1, tap: () => step(1, more) }),
  ];
  return {
    title: "Trạm tin của em", intro: secret ? "Bạn gửi một con số. Nó là gì?" : "Số của em hôm nay là mấy?",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 6.0, 0.3] : [-2.45, 0, 0.3, 7.1, 4.6, 0.3]),
    hots,
    secret,
    layout(t) {
      m.group.position.set(0, 0.05, -0.3);
      less.group.position.set(-1.6, 0.55, 0.4);
      more.group.position.set(1.6, 0.55, 0.4);
      cardY = t ? 3.05 : 2.6;
      card.position.set(0, cardY, 0.2);
      out.position.set(t ? 0 : 4.8, t ? 5.0 : 2.4, 0);
    },
    enter() {
      ki = 0; v = KINDS[0].start; fr = 0; moved = false; solved = false;
      paint();
      buttons();
      hots[1].el.classList.add("hint");
    },
    demo: { step: (d) => step(d, d > 0 ? more : less), pick: pickKind, frame: frameNext, guess },
    get state() { return { kind: kind().id, v, frame: fr, solved, secret }; },
    get info() { return { kind: kind(), v, frame: fr }; },
  };
}
